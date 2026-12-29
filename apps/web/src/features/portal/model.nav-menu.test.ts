import { describe, expect, it } from 'vitest';
import {
	addMegaColumn,
	addMegaColumnItem,
	addNestedChildItem,
	addSubMenuItem,
	addTopMenuItem,
	buildStressTestMenus,
	computeVisibleMenus,
	countMenuStats,
	DEFAULT_PORTAL_MENUS,
	deleteMegaColumn,
	deleteMegaColumnItem,
	deleteNestedChildItem,
	deleteSubMenuItem,
	deleteTopMenuItem,
	filterMenuTree,
	parseMenuConfig,
	reorderTopMenuItem,
	serializeMenuConfig,
	toggleNavVariant,
	updateTopMenuItem
} from './model.nav-menu';

describe('portal navigation menu model', () => {
	it('keeps all items visible when total width fits budget', () => {
		const menus = DEFAULT_PORTAL_MENUS.slice(0, 4);
		const widths = [100, 110, 120, 90];
		const result = computeVisibleMenus(menus, widths, 600, 20, 110);
		expect(result.visible).toHaveLength(4);
		expect(result.overflow).toHaveLength(0);
	});

	it('moves excess items to overflow on tight width', () => {
		const menus = buildStressTestMenus();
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

		const renamed = updateTopMenuItem(movedUp, newMenu.id, { label: 'Investasi & KEK' });
		expect(renamed.find((m) => m.id === newMenu.id)?.label).toBe('Investasi & KEK');

		const deleted = deleteTopMenuItem(renamed, newMenu.id);
		expect(deleted).toHaveLength(DEFAULT_PORTAL_MENUS.length);
	});

	it('mutates dropdown sub-menus, mega-columns, and level-3 nested items', () => {
		let menus = addSubMenuItem(DEFAULT_PORTAL_MENUS, 'menu-berita', {
			label: 'Buletin Bulanan',
			href: '/berita'
		});
		const beritaMenu = menus.find((m) => m.id === 'menu-berita');
		const createdSub = beritaMenu?.items?.[beritaMenu.items.length - 1];
		expect(createdSub).toBeDefined();
		expect(createdSub?.label).toBe('Buletin Bulanan');

		menus = addNestedChildItem(menus, 'menu-berita', createdSub!.id, {
			label: 'Edisi Desember 2026',
			href: '/berita'
		});
		const nestedId = menus
			.find((m) => m.id === 'menu-berita')
			?.items?.find((s) => s.id === createdSub!.id)?.children?.[0]?.id;
		expect(nestedId).toBeDefined();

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

		menus = addMegaColumnItem(menus, 'menu-layanan', newCol!.id, {
			label: 'Bantuan Hukum Gratis',
			href: '/layanan'
		});
		const addedColItem = menus
			.find((m) => m.id === 'menu-layanan')
			?.columns?.find((c) => c.id === newCol!.id)?.items[0];
		expect(addedColItem?.label).toBe('Bantuan Hukum Gratis');

		menus = deleteMegaColumnItem(menus, 'menu-layanan', newCol!.id, addedColItem!.id);
		expect(
			menus.find((m) => m.id === 'menu-layanan')?.columns?.find((c) => c.id === newCol!.id)?.items
		).toHaveLength(0);

		menus = deleteMegaColumn(menus, 'menu-layanan', newCol!.id);
		expect(menus.find((m) => m.id === 'menu-layanan')?.columns).toHaveLength(
			DEFAULT_PORTAL_MENUS.find((m) => m.id === 'menu-layanan')!.columns!.length
		);
	});

	it('searches top menus, mega-menu items, and level-3 nested items', () => {
		const hitsMorowali = filterMenuTree(DEFAULT_PORTAL_MENUS, 'Morowali');
		expect(hitsMorowali.some((hit) => hit.label.includes('Morowali'))).toBe(true);

		const hitsApbd = filterMenuTree(DEFAULT_PORTAL_MENUS, 'APBD');
		expect(hitsApbd.some((hit) => hit.label.includes('APBD'))).toBe(true);

		expect(filterMenuTree(DEFAULT_PORTAL_MENUS, '   ')).toHaveLength(0);
	});

	it('counts stats and roundtrips JSON configuration', () => {
		const stats = countMenuStats(DEFAULT_PORTAL_MENUS);
		expect(stats.totalTopMenus).toBe(8);
		expect(stats.megaMenus).toBe(3);
		expect(stats.dropdownMenus).toBe(4);
		expect(stats.totalSubItems).toBeGreaterThanOrEqual(20);

		const json = serializeMenuConfig(DEFAULT_PORTAL_MENUS);
		const parsed = parseMenuConfig(json);
		expect(parsed).toHaveLength(DEFAULT_PORTAL_MENUS.length);
		expect(parsed[0]?.label).toBe(DEFAULT_PORTAL_MENUS[0]?.label);

		expect(() => parseMenuConfig('{ invalid json')).toThrow();
		expect(() => parseMenuConfig('[]')).toThrow();
	});

	it('toggles between priority-rail and editorial-index', () => {
		expect(toggleNavVariant('priority-rail')).toBe('editorial-index');
		expect(toggleNavVariant('editorial-index')).toBe('priority-rail');
	});
});
