import { describe, expect, it } from 'vitest';
import {
	addMegaColumn,
	addMegaColumnItem,
	addNestedChildItem,
	addSubMenuItem,
	addTopMenuItem,
	computeVisibleMenus,
	DEFAULT_NAV_CTA,
	DEFAULT_PORTAL_MENUS,
	DEFAULT_PORTAL_NAVIGATION,
	deleteMegaColumn,
	deleteMegaColumnItem,
	deleteNestedChildItem,
	deleteSubMenuItem,
	deleteTopMenuItem,
	filterMenuTree,
	isExternalUrl,
	parseMenuConfig,
	reorderTopMenuItem,
	serializeMenuConfig,
	updateMegaColumn,
	updateMegaColumnItem,
	updateMenuSpotlight,
	updateNestedChildItem,
	updateSubMenuItem,
	updateTopMenuItem
} from './model';

describe('navigation model', () => {
	it('detects external http and https urls and rejects internal or unsafe schemes', () => {
		expect(isExternalUrl('https://sultengprov.go.id')).toBe(true);
		expect(isExternalUrl('http://ppid.sultengprov.go.id/info')).toBe(true);
		expect(isExternalUrl('  HTTPS://example.com  ')).toBe(true);
		expect(isExternalUrl('/layanan')).toBe(false);
		expect(isExternalUrl('/ppid#permohonan')).toBe(false);
		expect(isExternalUrl('/transparansi?sector=pendidikan')).toBe(false);
		expect(isExternalUrl('#permohonan')).toBe(false);
		expect(isExternalUrl('javascript:alert(1)')).toBe(false);
		expect(isExternalUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
		expect(isExternalUrl('')).toBe(false);
		expect(isExternalUrl('   ')).toBe(false);
	});

	it('provides default public navigation singleton with cta and menus', () => {
		expect(DEFAULT_PORTAL_NAVIGATION.variant).toBe('priority-rail');
		expect(DEFAULT_PORTAL_NAVIGATION.cta).toEqual(DEFAULT_NAV_CTA);
		expect(DEFAULT_PORTAL_NAVIGATION.menus).toHaveLength(DEFAULT_PORTAL_MENUS.length);
	});

	it('keeps all items visible when total width fits budget', () => {
		const menus = DEFAULT_PORTAL_MENUS.slice(0, 4);
		const widths = [100, 110, 120, 90];
		const result = computeVisibleMenus(menus, widths, 600, 20, 110);
		expect(result.visible).toHaveLength(4);
		expect(result.overflow).toHaveLength(0);
	});

	it('moves excess items to overflow on tight width', () => {
		const menus = DEFAULT_PORTAL_MENUS;
		const widths = menus.map(() => 110);
		const result = computeVisibleMenus(menus, widths, 560, 16, 110);
		expect(result.visible.length).toBeGreaterThanOrEqual(2);
		expect(result.visible.length).toBeLessThanOrEqual(4);
		expect(result.visible.length + result.overflow.length).toBe(menus.length);
	});

	it('skips hidden menus automatically', () => {
		const withHidden = updateTopMenuItem(DEFAULT_PORTAL_MENUS, 'menu-beranda', { visible: false });
		const widths = withHidden.map(() => 90);
		const result = computeVisibleMenus(withHidden, widths, 1200, 16, 110);
		expect(result.visible).toHaveLength(DEFAULT_PORTAL_MENUS.length - 1);
		expect(result.overflow).toHaveLength(0);
	});

	it('supports immutable top-level CRUD and reordering with validation', () => {
		expect(() =>
			addTopMenuItem(DEFAULT_PORTAL_MENUS, { label: '   ', href: '/test', type: 'link' })
		).toThrow();

		const added = addTopMenuItem(DEFAULT_PORTAL_MENUS, {
			label: 'Investasi Daerah',
			href: '/layanan',
			type: 'mega'
		});
		expect(added).toHaveLength(DEFAULT_PORTAL_MENUS.length + 1);
		const newMenu = added[added.length - 1]!;
		expect(newMenu.type).toBe('mega');
		expect(newMenu.columns?.length ?? 0).toBeGreaterThanOrEqual(2);

		const movedUp = reorderTopMenuItem(added, newMenu.id, 'up');
		expect(movedUp[movedUp.length - 2]?.id).toBe(newMenu.id);

		const movedDown = reorderTopMenuItem(movedUp, newMenu.id, 'down');
		expect(movedDown[movedDown.length - 1]?.id).toBe(newMenu.id);

		const renamed = updateTopMenuItem(movedDown, newMenu.id, { label: 'Investasi & KEK' });
		expect(renamed.find((m) => m.id === newMenu.id)?.label).toBe('Investasi & KEK');

		const toggled = updateTopMenuItem(renamed, newMenu.id, { visible: false });
		expect(toggled.find((m) => m.id === newMenu.id)?.visible).toBe(false);

		const deleted = deleteTopMenuItem(toggled, newMenu.id);
		expect(deleted).toHaveLength(DEFAULT_PORTAL_MENUS.length);
		expect(DEFAULT_PORTAL_MENUS.some((m) => m.id === newMenu.id)).toBe(false);
	});

	it('supports immutable CRUD for dropdown items, mega columns, mega items, level-3 children, and spotlight', () => {
		let menus = addSubMenuItem(DEFAULT_PORTAL_MENUS, 'menu-berita', {
			label: 'Buletin Bulanan',
			href: '/berita'
		});
		const beritaMenu = menus.find((m) => m.id === 'menu-berita');
		const createdSub = beritaMenu?.items?.[beritaMenu.items.length - 1];
		expect(createdSub).toBeDefined();
		expect(createdSub?.label).toBe('Buletin Bulanan');

		menus = updateSubMenuItem(menus, 'menu-berita', createdSub!.id, {
			label: 'Buletin Resmi',
			href: 'https://example.com/buletin'
		});
		expect(
			menus.find((m) => m.id === 'menu-berita')?.items?.find((s) => s.id === createdSub!.id)?.label
		).toBe('Buletin Resmi');

		menus = addNestedChildItem(menus, 'menu-berita', createdSub!.id, {
			label: 'Edisi Desember 2026',
			href: '/berita'
		});
		const nestedId = menus
			.find((m) => m.id === 'menu-berita')
			?.items?.find((s) => s.id === createdSub!.id)?.children?.[0]?.id;
		expect(nestedId).toBeDefined();

		menus = updateNestedChildItem(menus, 'menu-berita', createdSub!.id, nestedId!, {
			label: 'Edisi Khusus',
			href: 'https://example.com/edisi'
		});
		expect(
			menus
				.find((m) => m.id === 'menu-berita')
				?.items?.find((s) => s.id === createdSub!.id)
				?.children?.find((c) => c.id === nestedId)?.label
		).toBe('Edisi Khusus');

		menus = deleteNestedChildItem(menus, 'menu-berita', createdSub!.id, nestedId!);
		expect(
			menus.find((m) => m.id === 'menu-berita')?.items?.find((s) => s.id === createdSub!.id)
				?.children
		).toHaveLength(0);

		menus = deleteSubMenuItem(menus, 'menu-berita', createdSub!.id);
		expect(menus.find((m) => m.id === 'menu-berita')?.items).toHaveLength(
			DEFAULT_PORTAL_MENUS.find((m) => m.id === 'menu-berita')!.items!.length
		);

		menus = addMegaColumn(menus, 'menu-layanan', 'Layanan Khusus');
		const layanan = menus.find((m) => m.id === 'menu-layanan');
		const newCol = layanan?.columns?.[layanan.columns.length - 1];
		expect(newCol).toBeDefined();

		menus = updateMegaColumn(menus, 'menu-layanan', newCol!.id, 'Layanan Prioritas');
		expect(
			menus.find((m) => m.id === 'menu-layanan')?.columns?.find((c) => c.id === newCol!.id)?.title
		).toBe('Layanan Prioritas');

		menus = addMegaColumnItem(menus, 'menu-layanan', newCol!.id, {
			label: 'Bantuan Hukum Gratis',
			href: '/layanan'
		});
		const addedColItem = menus
			.find((m) => m.id === 'menu-layanan')
			?.columns?.find((c) => c.id === newCol!.id)?.items[0];
		expect(addedColItem?.label).toBe('Bantuan Hukum Gratis');

		menus = updateMegaColumnItem(menus, 'menu-layanan', newCol!.id, addedColItem!.id, {
			label: 'Bantuan Hukum',
			href: 'https://example.com/hukum'
		});
		expect(
			menus
				.find((m) => m.id === 'menu-layanan')
				?.columns?.find((c) => c.id === newCol!.id)
				?.items.find((i) => i.id === addedColItem!.id)?.href
		).toBe('https://example.com/hukum');

		menus = deleteMegaColumnItem(menus, 'menu-layanan', newCol!.id, addedColItem!.id);
		expect(
			menus.find((m) => m.id === 'menu-layanan')?.columns?.find((c) => c.id === newCol!.id)?.items
		).toHaveLength(0);

		menus = deleteMegaColumn(menus, 'menu-layanan', newCol!.id);
		expect(menus.find((m) => m.id === 'menu-layanan')?.columns).toHaveLength(
			DEFAULT_PORTAL_MENUS.find((m) => m.id === 'menu-layanan')!.columns!.length
		);

		menus = updateMenuSpotlight(menus, 'menu-layanan', {
			kicker: 'Baru',
			title: 'Portal Terpadu',
			description: 'Akses layanan dalam satu pintu.',
			ctaLabel: 'Kunjungi',
			href: 'https://example.com/portal'
		});
		expect(menus.find((m) => m.id === 'menu-layanan')?.spotlight?.ctaLabel).toBe('Kunjungi');

		menus = updateMenuSpotlight(menus, 'menu-layanan', undefined);
		expect(menus.find((m) => m.id === 'menu-layanan')?.spotlight).toBeUndefined();
	});

	it('searches top menus, mega-menu items, and level-3 nested items', () => {
		const hitsMorowali = filterMenuTree(DEFAULT_PORTAL_MENUS, 'Morowali');
		expect(hitsMorowali.some((hit) => hit.label.includes('Morowali'))).toBe(true);

		const hitsApbd = filterMenuTree(DEFAULT_PORTAL_MENUS, 'APBD');
		expect(hitsApbd.some((hit) => hit.label.includes('APBD'))).toBe(true);

		expect(filterMenuTree(DEFAULT_PORTAL_MENUS, '   ')).toHaveLength(0);
	});

	it('preserves trailing spaces and empty values during interactive draft edits', () => {
		const withSpace = updateTopMenuItem(DEFAULT_PORTAL_MENUS, 'menu-beranda', {
			label: 'Profil ',
			href: ''
		});
		const edited = withSpace.find((m) => m.id === 'menu-beranda');
		expect(edited?.label).toBe('Profil ');
		expect(edited?.href).toBe('');

		const beritaSubId = DEFAULT_PORTAL_MENUS.find((m) => m.id === 'menu-berita')!.items![0]!.id;
		const subEdited = updateSubMenuItem(DEFAULT_PORTAL_MENUS, 'menu-berita', beritaSubId, {
			label: 'Berita ',
			href: ''
		});
		const sub = subEdited
			.find((m) => m.id === 'menu-berita')
			?.items?.find((s) => s.id === beritaSubId);
		expect(sub?.label).toBe('Berita ');
		expect(sub?.href).toBe('');
	});

	it('roundtrips JSON configuration and reports English validation errors', () => {
		const json = serializeMenuConfig(DEFAULT_PORTAL_MENUS);
		const parsed = parseMenuConfig(json);
		expect(parsed).toHaveLength(DEFAULT_PORTAL_MENUS.length);
		expect(parsed[0]?.label).toBe(DEFAULT_PORTAL_MENUS[0]?.label);

		expect(() => parseMenuConfig('{ invalid json')).toThrow('Invalid JSON format');
		expect(() => parseMenuConfig('[]')).toThrow('JSON array with at least 1 menu');
		expect(() => parseMenuConfig('[null]')).toThrow('Menu item #1 is not a valid object');
		expect(() => parseMenuConfig('[{"href":"/a"}]')).toThrow(
			'Menu item #1 must include a "label" property'
		);
	});
});
