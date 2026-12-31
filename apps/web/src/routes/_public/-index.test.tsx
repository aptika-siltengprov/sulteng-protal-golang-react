import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { articleKeys, type PortalArticle } from '@/features/articles';
import type { PortalEvent } from '@/features/events';
import { renderPortalApp } from './-portal-test-utils';

function makeHomeArticle(index: number, overrides: Partial<PortalArticle> = {}): PortalArticle {
	return {
		id: `home-art-${index}`,
		slug: `artikel-beranda-${index}`,
		title: `Artikel Beranda ${index}`,
		excerpt: `Ringkasan artikel beranda ${index}.`,
		body: null,
		coverImageUrl: `/images/gov_meeting.jpg`,
		coverImageAlt: `Gambar artikel ${index}`,
		publishingUnit: 'Diskominfo Sulteng',
		featured: false,
		blocks: [],
		categoryId: 'cat-1',
		category: { id: 'cat-1', name: 'Berita', slug: 'berita', status: 'active' },
		tags: [],
		status: 'published',
		publishedAt: `2026-12-${String(10 + index).padStart(2, '0')}T01:00:00Z`,
		archivedAt: null,
		createdAt: `2026-12-${String(10 + index).padStart(2, '0')}T01:00:00Z`,
		updatedAt: `2026-12-${String(10 + index).padStart(2, '0')}T01:00:00Z`,
		...overrides
	};
}

function makeHomeEvent(index: number, overrides: Partial<PortalEvent> = {}): PortalEvent {
	return {
		id: `home-ev-${index}`,
		slug: `acara-beranda-${index}`,
		title: `Acara Beranda ${index}`,
		summary: `Ringkasan acara beranda ${index}.`,
		description: null,
		startsAt: `2027-02-${String(10 + index).padStart(2, '0')}T01:00:00Z`,
		endsAt: `2027-02-${String(10 + index).padStart(2, '0')}T05:00:00Z`,
		isAllDay: false,
		timezone: 'Asia/Makassar',
		attendanceMode: 'in_person',
		venueName: 'Gedung Pogombo',
		venueAddress: 'Palu',
		onlineUrl: null,
		organizer: 'Diskominfo',
		coverImageUrl: null,
		contactInfo: null,
		registrationUrl: null,
		featured: false,
		feeLabel: 'Gratis',
		regency: 'Kota Palu',
		imageAlt: null,
		capacity: 100,
		registeredCount: 20,
		rundown: [],
		speakers: [],
		requirements: [],
		benefits: [],
		relatedArticleId: null,
		relatedArticle: null,
		categoryId: null,
		tags: [],
		status: 'published',
		publishedAt: '2026-12-20T00:00:00Z',
		cancelledAt: null,
		cancellationReason: null,
		archivedAt: null,
		createdAt: '2026-12-20T00:00:00Z',
		updatedAt: '2026-12-20T00:00:00Z',
		...overrides
	};
}

function createHomeArticlesFetchMock(
	options: {
		articles?: PortalArticle[];
		error?: boolean;
		onArticlesRequest?: () => Promise<Response> | null;
	} = {}
) {
	const { articles = [], error = false, onArticlesRequest } = options;
	return vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
		const req = input as Request;
		if (req.url.includes('/api/v1/public/articles')) {
			const custom = onArticlesRequest?.();
			if (custom) {
				return custom;
			}
			if (error) {
				return new Response(JSON.stringify({ status: 500, title: 'Server Error' }), {
					status: 500,
					headers: { 'Content-Type': 'application/problem+json' }
				});
			}
			return new Response(
				JSON.stringify({
					items: articles,
					page: 1,
					pageSize: 10,
					totalItems: articles.length,
					totalPages: articles.length > 0 ? 1 : 0
				}),
				{ status: 200, headers: { 'Content-Type': 'application/json' } }
			);
		}
		return new Response(JSON.stringify({ status: 401 }), {
			status: 401,
			headers: { 'Content-Type': 'application/problem+json' }
		});
	});
}

describe('Public portal shell and landing page (/)', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
		delete document.documentElement.dataset.textScale;
	});

	it('renders the Sulawesi Tengah landing page inside .portal-theme with route-specific head metadata and isolated fonts/CSS', async () => {
		const { container, router } = renderPortalApp('/');

		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: /Urus pajak, sekolah, izin, hingga cek APBD dalam satu pintu/i
			})
		).toBeInTheDocument();

		const portalWrapper = container.querySelector('.portal-theme');
		expect(portalWrapper).toBeInTheDocument();
		expect(
			screen.getByText('Kondisi Harian & Esensial Warga Sulteng · Diperbarui 25 Des 2026')
		).toBeInTheDocument();
		expect(
			screen.getByRole('region', { name: 'Peringatan Dini Informasi Serta-Merta' })
		).toBeInTheDocument();

		const images = Array.from(container.querySelectorAll('img'));
		expect(images.length).toBeGreaterThan(0);
		for (const img of images) {
			expect(img.getAttribute('src')).toMatch(/^\/images\/gov_/);
		}

		const links = router.state.matches
			.flatMap((match) => match.links ?? [])
			.filter((link): link is NonNullable<typeof link> => Boolean(link));
		const stylesheetLinks = links.filter((link) => link.rel === 'stylesheet');
		// Root appCss + Google Fonts + isolated portal.css (?url resolves to "" under Vitest)
		expect(stylesheetLinks).toHaveLength(3);
		expect(stylesheetLinks.some((link) => String(link.href).includes('fonts.googleapis.com'))).toBe(
			true
		);

		const meta = router.state.matches
			.flatMap((match) => match.meta ?? [])
			.filter((item): item is NonNullable<typeof item> => Boolean(item));
		expect(meta.some((m) => 'title' in m && String(m.title).includes('Sulawesi Tengah'))).toBe(
			true
		);
		expect(
			meta.some(
				(m) =>
					'name' in m &&
					m.name === 'description' &&
					'content' in m &&
					String(m.content).includes('sultengprov.go.id')
			)
		).toBe(true);
	});

	it('cycles hero spotlight carousel slides interactively', async () => {
		const user = userEvent.setup();
		renderPortalApp('/');

		const counter = await screen.findByTestId('hero-slide-counter');
		expect(counter).toHaveTextContent('01 / 03');

		await user.click(screen.getByRole('button', { name: 'Slide berikutnya' }));
		expect(counter).toHaveTextContent('02 / 03');

		await user.click(screen.getByRole('button', { name: 'Slide berikutnya' }));
		expect(counter).toHaveTextContent('03 / 03');

		await user.click(screen.getByRole('button', { name: 'Slide berikutnya' }));
		expect(counter).toHaveTextContent('01 / 03');

		await user.click(screen.getByRole('button', { name: 'Slide sebelumnya' }));
		expect(counter).toHaveTextContent('03 / 03');
	});

	it('returns live categorized search results and deep-links to /layanan?service=<id> with checklist & Escape/backdrop close', async () => {
		const user = userEvent.setup();
		const { router } = renderPortalApp('/');

		const searchInput = await screen.findByLabelText(/Cari layanan publik, pajak kendaraan/i);
		await user.type(searchInput, 'Pajak Kendaraan');

		const resultsRegion = await screen.findByTestId('portal-search-results');
		expect(within(resultsRegion).getByText('Layanan')).toBeInTheDocument();
		expect(within(resultsRegion).getByText('Regulasi')).toBeInTheDocument();

		const taxResult = within(resultsRegion).getByRole('button', {
			name: /Cek & Pembayaran Pajak Kendaraan Bermotor/i
		});
		fireEvent.mouseDown(taxResult);

		const dialog = await screen.findByRole('dialog');
		expect(router.state.location.pathname).toBe('/layanan');
		expect(router.state.location.searchStr).toContain('service=');
		expect(within(dialog).getByText(/Standar Pelayanan Wajib/i)).toBeInTheDocument();
		expect(within(dialog).getByTestId('service-checklist-counter')).toHaveTextContent(
			'0 / 4 berkas siap'
		);

		const firstCheckbox = within(dialog).getAllByRole('checkbox')[0]!;
		await user.click(firstCheckbox);
		expect(within(dialog).getByTestId('service-checklist-counter')).toHaveTextContent(
			'1 / 4 berkas siap'
		);

		await user.keyboard('{Escape}');
		await waitFor(() => {
			expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
			expect(router.state.location.searchStr).not.toContain('service=');
		});

		const serviceButton = screen.getByRole('button', { name: /Lihat Panduan & Tarif/i });
		await user.click(serviceButton);
		const reopenedDialog = await screen.findByRole('dialog');
		expect(router.state.location.searchStr).toContain('service=');
		expect(within(reopenedDialog).getByTestId('service-checklist-counter')).toHaveTextContent(
			'0 / 4 berkas siap'
		);

		await user.click(reopenedDialog);
		await waitFor(() => {
			expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
			expect(router.state.location.searchStr).not.toContain('service=');
		});
	});

	it('toggles A / A+ text scale on .portal-theme without mutating document.documentElement', async () => {
		const user = userEvent.setup();
		const { container } = renderPortalApp('/');

		const wrapper = await waitFor(() => {
			const el = container.querySelector('.portal-theme');
			expect(el).toBeInTheDocument();
			return el!;
		});

		expect(wrapper).toHaveAttribute('data-text-scale', 'normal');
		expect(document.documentElement.dataset.textScale).toBeUndefined();

		await user.click(screen.getByRole('button', { name: 'Teks Besar (A+)' }));
		expect(wrapper).toHaveAttribute('data-text-scale', 'large');
		expect(document.documentElement.dataset.textScale).toBeUndefined();

		await user.click(screen.getByRole('button', { name: 'Teks Normal' }));
		expect(wrapper).toHaveAttribute('data-text-scale', 'normal');
		expect(document.documentElement.dataset.textScale).toBeUndefined();
	});

	it('expands emergency evacuation guidance and toggles mobile navigation drawer', async () => {
		const user = userEvent.setup();
		renderPortalApp('/');

		const alertButton = await screen.findByRole('button', { name: /Panduan Evakuasi & 112/i });
		expect(alertButton).toHaveAttribute('aria-expanded', 'false');
		await user.click(alertButton);
		expect(alertButton).toHaveAttribute('aria-expanded', 'true');
		expect(screen.getByText(/Hotline Darurat 24 Jam/i)).toBeInTheDocument();

		const menuButton = screen.getByRole('button', { name: 'Buka menu navigasi' });
		await user.click(menuButton);
		expect(screen.getByRole('dialog', { name: 'Navigasi seluler portal' })).toBeInTheDocument();
	});

	it('isolates portal styles and Google Fonts from /login when navigating from / to /login', async () => {
		const user = userEvent.setup();
		const { container, router } = renderPortalApp('/');

		await screen.findByRole('heading', {
			level: 1,
			name: /Urus pajak, sekolah, izin, hingga cek APBD dalam satu pintu/i
		});
		await user.click(screen.getByRole('button', { name: 'Teks Besar (A+)' }));
		expect(container.querySelector('.portal-theme')).toHaveAttribute('data-text-scale', 'large');

		await router.navigate({ to: '/login' });

		expect(await screen.findByRole('heading', { name: 'Mee At Portal' })).toBeInTheDocument();
		expect(container.querySelector('.portal-theme')).not.toBeInTheDocument();
		expect(document.documentElement.dataset.textScale).toBeUndefined();

		const loginLinks = router.state.matches
			.flatMap((match) => match.links ?? [])
			.filter((link): link is NonNullable<typeof link> => Boolean(link));
		const loginStylesheets = loginLinks.filter((link) => link.rel === 'stylesheet');
		expect(loginStylesheets).toHaveLength(1);
		expect(loginLinks.some((link) => String(link.href).includes('fonts.googleapis.com'))).toBe(
			false
		);
		expect(loginLinks.some((link) => String(link.href).includes('portal'))).toBe(false);
	});

	it('renders top 4 upcoming live events in home events block and handles empty/error states with no mock fallback', async () => {
		const events = [1, 2, 3, 4, 5].map((n) => makeHomeEvent(n));
		const fetchWithEvents = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			if (req.url.includes('/api/v1/public/events')) {
				return new Response(
					JSON.stringify({
						items: events.slice(0, 4),
						page: 1,
						pageSize: 4,
						totalItems: 5,
						totalPages: 2
					}),
					{ status: 200, headers: { 'Content-Type': 'application/json' } }
				);
			}
			return new Response(JSON.stringify({ status: 401 }), {
				status: 401,
				headers: { 'Content-Type': 'application/problem+json' }
			});
		});

		renderPortalApp('/', { fetchMock: fetchWithEvents });
		const block = await screen.findByTestId('home-events-block');
		expect(within(block).getByText('Acara Beranda 1')).toBeInTheDocument();
		expect(within(block).getByText('Acara Beranda 4')).toBeInTheDocument();
		expect(within(block).queryByText('Acara Beranda 5')).not.toBeInTheDocument();

		cleanup();

		const fetchEmpty = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			if (req.url.includes('/api/v1/public/events')) {
				return new Response(
					JSON.stringify({ items: [], page: 1, pageSize: 4, totalItems: 0, totalPages: 0 }),
					{ status: 200, headers: { 'Content-Type': 'application/json' } }
				);
			}
			return new Response(JSON.stringify({ status: 401 }), {
				status: 401,
				headers: { 'Content-Type': 'application/problem+json' }
			});
		});

		renderPortalApp('/', { fetchMock: fetchEmpty });
		expect(await screen.findByTestId('home-events-empty')).toBeInTheDocument();

		cleanup();

		const fetchError = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			if (req.url.includes('/api/v1/public/events')) {
				return new Response(JSON.stringify({ status: 500, title: 'Server Error' }), {
					status: 500,
					headers: { 'Content-Type': 'application/problem+json' }
				});
			}
			return new Response(JSON.stringify({ status: 401 }), {
				status: 401,
				headers: { 'Content-Type': 'application/problem+json' }
			});
		});

		renderPortalApp('/', { fetchMock: fetchError });
		expect(await screen.findByTestId('home-events-error')).toBeInTheDocument();
	});

	it('renders featured lead + 2 secondary live articles on / and handles empty/error states with no mock fallback', async () => {
		const articles = [
			makeHomeArticle(1, { title: 'Artikel Terlama Tersembunyi' }),
			makeHomeArticle(2, { featured: true, title: 'Artikel Utama Terpilih' }),
			makeHomeArticle(3),
			makeHomeArticle(4)
		];

		renderPortalApp('/', { fetchMock: createHomeArticlesFetchMock({ articles }) });
		const newsSection = await screen.findByTestId('home-news-section');
		expect(within(newsSection).getByText('Artikel Utama Terpilih')).toBeInTheDocument();
		expect(within(newsSection).getByText('Artikel Beranda 4')).toBeInTheDocument();
		expect(within(newsSection).getByText('Artikel Beranda 3')).toBeInTheDocument();
		expect(within(newsSection).queryByText('Artikel Terlama Tersembunyi')).not.toBeInTheDocument();
		expect(
			within(newsSection).queryByText(/Rapat Koordinasi Penguatan Koperasi Kelurahan/i)
		).not.toBeInTheDocument();

		cleanup();

		renderPortalApp('/', { fetchMock: createHomeArticlesFetchMock({ articles: [] }) });
		expect(await screen.findByTestId('home-news-empty')).toBeInTheDocument();

		cleanup();

		renderPortalApp('/', { fetchMock: createHomeArticlesFetchMock({ error: true }) });
		expect(await screen.findByTestId('home-news-error')).toBeInTheDocument();
	});

	it('renders loading state on / while the public articles request is pending', async () => {
		let holdPending = false;
		let resolvePending!: (response: Response) => void;
		const article = makeHomeArticle(1, { title: 'Artikel Setelah Memuat' });

		const fetchMock = createHomeArticlesFetchMock({
			articles: [article],
			onArticlesRequest: () => {
				if (holdPending) {
					return new Promise<Response>((resolve) => {
						resolvePending = resolve;
					});
				}
				return null;
			}
		});

		const { queryClient } = renderPortalApp('/', { fetchMock });
		const newsSection = await screen.findByTestId('home-news-section');
		expect(within(newsSection).getByText('Artikel Setelah Memuat')).toBeInTheDocument();

		holdPending = true;
		void queryClient.resetQueries({ queryKey: articleKeys.publicLists() });

		expect(await within(newsSection).findByText('Memuat publikasi terbaru...')).toBeInTheDocument();

		holdPending = false;
		resolvePending(
			new Response(
				JSON.stringify({
					items: [article],
					page: 1,
					pageSize: 10,
					totalItems: 1,
					totalPages: 1
				}),
				{ status: 200, headers: { 'Content-Type': 'application/json' } }
			)
		);

		expect(await within(newsSection).findByText('Artikel Setelah Memuat')).toBeInTheDocument();
	});

	it('queries live published articles in hero search and links to /berita/$slug', async () => {
		const user = userEvent.setup();
		const liveArticle = makeHomeArticle(9, {
			slug: 'siaran-pers-infrastruktur-2026',
			title: 'Siaran Pers Infrastruktur Sulteng 2026'
		});
		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			const url = new URL(req.url);
			if (
				url.pathname === '/api/v1/public/articles' &&
				url.searchParams.get('search') === 'Infrastruktur'
			) {
				return new Response(
					JSON.stringify({
						items: [liveArticle],
						page: 1,
						pageSize: 5,
						totalItems: 1,
						totalPages: 1
					}),
					{ status: 200, headers: { 'Content-Type': 'application/json' } }
				);
			}
			return new Response(JSON.stringify({ status: 401 }), {
				status: 401,
				headers: { 'Content-Type': 'application/problem+json' }
			});
		});

		const { router } = renderPortalApp('/', { fetchMock });
		const searchInput = await screen.findByLabelText(/Cari layanan publik, pajak kendaraan/i);
		await user.type(searchInput, 'Infrastruktur');

		const resultsRegion = await screen.findByTestId('portal-search-results');
		const articleResult = await within(resultsRegion).findByRole('button', {
			name: /Siaran Pers Infrastruktur Sulteng 2026/i
		});
		fireEvent.mouseDown(articleResult);

		await waitFor(() => {
			expect(router.state.location.pathname).toBe('/berita/siaran-pers-infrastruktur-2026');
		});
	});
});
