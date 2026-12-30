import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { NavCta, NavMenuItem } from '@/features/navigation';
import { PortalHeader } from './portal-header';

afterEach(cleanup);

const sampleMenus: NavMenuItem[] = [
	{
		id: 'menu-external',
		label: 'Portal Eksternal',
		href: 'https://data.sultengprov.go.id',
		type: 'link',
		visible: true
	},
	{
		id: 'menu-layanan',
		label: 'Layanan',
		href: '/layanan',
		type: 'mega',
		visible: true,
		columns: [
			{
				id: 'col-1',
				title: 'Akses Cepat',
				items: [
					{
						id: 'sub-ext',
						label: 'Samsat Online',
						href: 'https://samsat.sultengprov.go.id',
						children: [
							{
								id: 'nest-ext',
								label: 'Cek PKB Eksternal',
								href: 'http://pkb.sultengprov.go.id'
							}
						]
					},
					{
						id: 'sub-int',
						label: 'Panduan Internal',
						href: '/layanan#panduan'
					}
				]
			}
		],
		spotlight: {
			kicker: 'Eksternal',
			title: 'Buka Portal Resmi',
			description: 'Tautan eksternal.',
			ctaLabel: 'Kunjungi Situs',
			href: 'https://example.org/portal'
		}
	},
	{
		id: 'menu-berita',
		label: 'Berita',
		href: '/berita',
		type: 'dropdown',
		visible: true,
		items: [
			{
				id: 'sub-berita-ext',
				label: 'Kanal Video Eksternal',
				href: 'https://video.example.org',
				children: [
					{
						id: 'nest-berita-ext',
						label: 'Siaran Langsung',
						href: 'https://live.example.org'
					}
				]
			}
		]
	}
];

const visibleCta: NavCta = {
	label: 'Aduan Warga',
	href: '/ppid#permohonan',
	visible: true
};

const hiddenCta: NavCta = {
	label: 'Aduan Warga',
	href: '/ppid#permohonan',
	visible: false
};

describe('PortalHeader', () => {
	it('renders Priority+ Rail variant with visible editable internal CTA', async () => {
		const user = userEvent.setup();
		const onNavigateHref = vi.fn();

		render(
			<PortalHeader
				activeRoute="/ppid"
				variant="priority-rail"
				cta={visibleCta}
				menus={sampleMenus}
				onNavigateHref={onNavigateHref}
			/>
		);

		expect(screen.getByTestId('navbar-variant-priority-rail')).toBeInTheDocument();
		expect(screen.queryByTestId('navbar-variant-editorial-index')).not.toBeInTheDocument();
		expect(screen.queryByTestId('floating-navbar-switcher')).not.toBeInTheDocument();

		const ctaLink = screen.getByRole('link', { name: 'Aduan Warga' });
		expect(ctaLink).toHaveAttribute('href', '/ppid#permohonan');
		expect(ctaLink).toHaveAttribute('aria-current', 'page');
		expect(ctaLink).not.toHaveAttribute('target');

		await user.click(ctaLink);
		expect(onNavigateHref).toHaveBeenCalledWith('/ppid#permohonan');
	});

	it('renders Editorial Master Index variant and supports external primary CTA', () => {
		render(
			<PortalHeader
				activeRoute="/"
				variant="editorial-index"
				cta={{
					label: 'Portal Satu Data',
					href: 'https://satudata.sultengprov.go.id',
					visible: true
				}}
				menus={sampleMenus}
				onNavigateHref={vi.fn()}
			/>
		);

		expect(screen.getByTestId('navbar-variant-editorial-index')).toBeInTheDocument();
		expect(screen.queryByTestId('navbar-variant-priority-rail')).not.toBeInTheDocument();

		const ctaLink = screen.getByRole('link', { name: 'Portal Satu Data' });
		expect(ctaLink).toHaveAttribute('href', 'https://satudata.sultengprov.go.id');
		expect(ctaLink).toHaveAttribute('target', '_blank');
		expect(ctaLink).toHaveAttribute('rel', 'noopener noreferrer');
	});

	it('hides primary CTA when cta.visible is false in both variants', () => {
		const { rerender } = render(
			<PortalHeader
				activeRoute="/"
				variant="priority-rail"
				cta={hiddenCta}
				menus={sampleMenus}
				onNavigateHref={vi.fn()}
			/>
		);

		expect(screen.queryByRole('link', { name: 'Aduan Warga' })).not.toBeInTheDocument();

		rerender(
			<PortalHeader
				activeRoute="/"
				variant="editorial-index"
				cta={hiddenCta}
				menus={sampleMenus}
				onNavigateHref={vi.fn()}
			/>
		);

		expect(screen.queryByRole('link', { name: 'Aduan Warga' })).not.toBeInTheDocument();
	});

	it('renders external links with target=_blank rel=noopener noreferrer in Priority+ Rail mega menu and dropdown', async () => {
		const user = userEvent.setup();
		render(
			<PortalHeader
				activeRoute="/"
				variant="priority-rail"
				cta={visibleCta}
				menus={sampleMenus}
				onNavigateHref={vi.fn()}
			/>
		);

		const topExternal = screen.getByRole('link', { name: 'Portal Eksternal' });
		expect(topExternal).toHaveAttribute('target', '_blank');
		expect(topExternal).toHaveAttribute('rel', 'noopener noreferrer');

		await user.click(screen.getByRole('button', { name: 'Layanan' }));

		const megaItem = await screen.findByRole('link', { name: /Samsat Online/i });
		expect(megaItem).toHaveAttribute('target', '_blank');
		expect(megaItem).toHaveAttribute('rel', 'noopener noreferrer');

		const megaChild = screen.getByRole('link', { name: 'Cek PKB Eksternal' });
		expect(megaChild).toHaveAttribute('target', '_blank');
		expect(megaChild).toHaveAttribute('rel', 'noopener noreferrer');

		const spotlightCta = screen.getByRole('link', { name: 'Kunjungi Situs' });
		expect(spotlightCta).toHaveAttribute('target', '_blank');
		expect(spotlightCta).toHaveAttribute('rel', 'noopener noreferrer');

		const internalItem = screen.getByRole('link', { name: /Panduan Internal/i });
		expect(internalItem).not.toHaveAttribute('target');
	});

	it('opens Editorial Master Index overlay with external links and no Kelola Menu copy', async () => {
		const user = userEvent.setup();
		render(
			<PortalHeader
				activeRoute="/"
				variant="editorial-index"
				cta={visibleCta}
				menus={sampleMenus}
				onNavigateHref={vi.fn()}
			/>
		);

		await user.click(screen.getByRole('button', { name: /Indeks Menu/i }));
		const dialog = await screen.findByRole('dialog', { name: /Indeks master navigasi portal/i });

		const indexExternalLink = within(dialog).getByRole('link', { name: /Portal Eksternal/i });
		expect(indexExternalLink).toHaveAttribute('target', '_blank');
		expect(indexExternalLink).toHaveAttribute('rel', 'noopener noreferrer');

		await user.click(within(dialog).getByRole('button', { name: /Layanan/i }));
		const spotlightCta = within(dialog).getByRole('link', { name: 'Kunjungi Situs' });
		expect(spotlightCta).toHaveAttribute('target', '_blank');
		expect(spotlightCta).toHaveAttribute('rel', 'noopener noreferrer');
		expect(within(dialog).queryByText(/Kelola Menu/i)).not.toBeInTheDocument();
	});

	it('opens mobile drawer without Kelola button and renders external links safely', async () => {
		const user = userEvent.setup();
		render(
			<PortalHeader
				activeRoute="/"
				variant="priority-rail"
				cta={visibleCta}
				menus={sampleMenus}
				onNavigateHref={vi.fn()}
			/>
		);

		await user.click(screen.getByRole('button', { name: 'Buka menu navigasi' }));
		const drawer = await screen.findByRole('dialog', { name: /Navigasi seluler portal/i });

		expect(within(drawer).queryByRole('button', { name: /Kelola/i })).not.toBeInTheDocument();

		const extTop = within(drawer).getByRole('link', { name: 'Portal Eksternal' });
		expect(extTop).toHaveAttribute('target', '_blank');
		expect(extTop).toHaveAttribute('rel', 'noopener noreferrer');

		await user.click(within(drawer).getByRole('button', { name: 'Buka sub-menu Berita' }));
		const extSub = within(drawer).getByRole('link', { name: 'Kanal Video Eksternal' });
		expect(extSub).toHaveAttribute('target', '_blank');
		expect(extSub).toHaveAttribute('rel', 'noopener noreferrer');

		const extChild = within(drawer).getByRole('link', { name: /Siaran Langsung/i });
		expect(extChild).toHaveAttribute('target', '_blank');
		expect(extChild).toHaveAttribute('rel', 'noopener noreferrer');
	});

	it('uses contained overlays and omits skip link when previewMode is enabled', async () => {
		const user = userEvent.setup();
		const { rerender } = render(
			<PortalHeader
				activeRoute="/"
				variant="editorial-index"
				cta={visibleCta}
				menus={sampleMenus}
				previewMode
				onNavigateHref={vi.fn()}
			/>
		);

		expect(
			screen.queryByRole('link', { name: 'Langsung ke konten utama' })
		).not.toBeInTheDocument();
		expect(screen.getByTestId('navbar-variant-editorial-index')).toHaveClass('relative');
		expect(screen.getByTestId('navbar-variant-editorial-index')).not.toHaveClass('sticky');

		await user.click(screen.getByRole('button', { name: /Indeks Menu/i }));
		const dialog = await screen.findByRole('dialog', { name: /Indeks master navigasi portal/i });
		expect(dialog).toHaveClass('absolute');
		expect(dialog).not.toHaveClass('fixed');

		rerender(
			<PortalHeader
				activeRoute="/"
				variant="priority-rail"
				cta={visibleCta}
				menus={sampleMenus}
				previewMode
				onNavigateHref={vi.fn()}
			/>
		);

		await user.click(screen.getByRole('button', { name: 'Buka menu navigasi' }));
		const drawer = await screen.findByRole('dialog', { name: /Navigasi seluler portal/i });
		expect(drawer).toHaveClass('absolute');
		expect(drawer).not.toHaveClass('fixed');
	});
});
