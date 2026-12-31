import { cleanup, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { articleKeys, type PortalArticle, type PublicArticleCategory } from '@/features/articles';
import type { PortalEvent } from '@/features/events';
import { renderPortalApp } from './-portal-test-utils';

const TEST_ARTICLE_CATEGORIES: PublicArticleCategory[] = [
	{
		id: 'cat-berita',
		name: 'Berita',
		slug: 'berita',
		contentType: 'article',
		status: 'active',
		description: null,
		usageCount: 1,
		createdAt: '2026-12-01T00:00:00Z',
		updatedAt: '2026-12-01T00:00:00Z'
	},
	{
		id: 'cat-pengumuman',
		name: 'Pengumuman',
		slug: 'pengumuman',
		contentType: 'article',
		status: 'active',
		description: null,
		usageCount: 1,
		createdAt: '2026-12-01T00:00:00Z',
		updatedAt: '2026-12-01T00:00:00Z'
	},
	{
		id: 'cat-pelatihan',
		name: 'Pelatihan',
		slug: 'pelatihan',
		contentType: 'article',
		status: 'active',
		description: null,
		usageCount: 1,
		createdAt: '2026-12-01T00:00:00Z',
		updatedAt: '2026-12-01T00:00:00Z'
	}
];

function makeWords(count: number): string {
	return Array.from({ length: count }, (_, idx) => `kata${idx + 1}`).join(' ');
}

const TEST_ARTICLES: PortalArticle[] = [
	{
		id: 'art-1',
		slug: 'rakor-koperasi-desa-2026',
		title: 'Rapat Koordinasi Penguatan Koperasi Kelurahan',
		excerpt: 'Ringkasan resmi rapat koordinasi koperasi.',
		body: null,
		coverImageUrl: '/images/gov_meeting.jpg',
		coverImageAlt: 'Rapat koperasi',
		publishingUnit: 'Biro Ekonomi Setda',
		featured: true,
		blocks: [{ id: 'b-1', type: 'text', paragraphs: [makeWords(320)] }],
		categoryId: 'cat-berita',
		category: { id: 'cat-berita', name: 'Berita', slug: 'berita', status: 'active' },
		tags: [{ id: 'tag-ekonomi', name: 'Ekonomi', slug: 'ekonomi', status: 'active' }],
		status: 'published',
		publishedAt: '2026-12-20T01:00:00Z',
		archivedAt: null,
		createdAt: '2026-12-20T01:00:00Z',
		updatedAt: '2026-12-20T01:00:00Z'
	},
	{
		id: 'art-2',
		slug: 'pengumuman-pajak-2026',
		title: 'Pemutihan Denda Pajak Kendaraan Bermotor 2026',
		excerpt: 'Program relaksasi pajak daerah.',
		body: `<p>${makeWords(120)}</p>`,
		coverImageUrl: null,
		coverImageAlt: null,
		publishingUnit: 'Bapenda Sulteng',
		featured: false,
		blocks: [],
		categoryId: 'cat-pengumuman',
		category: { id: 'cat-pengumuman', name: 'Pengumuman', slug: 'pengumuman', status: 'active' },
		tags: [{ id: 'tag-pajak', name: 'Pajak', slug: 'pajak', status: 'active' }],
		status: 'published',
		publishedAt: '2026-12-24T01:00:00Z',
		archivedAt: null,
		createdAt: '2026-12-24T01:00:00Z',
		updatedAt: '2026-12-24T01:00:00Z'
	},
	{
		id: 'art-3',
		slug: 'pelatihan-digital-2026',
		title: 'Pelatihan Transformasi Digital OPD Sulawesi Tengah',
		excerpt: 'Peningkatan kapasitas aparatur.',
		body: null,
		coverImageUrl: null,
		coverImageAlt: null,
		publishingUnit: 'Diskominfo Sulteng',
		featured: false,
		blocks: [{ id: 'b-3', type: 'text', paragraphs: [makeWords(210)] }],
		categoryId: 'cat-pelatihan',
		category: { id: 'cat-pelatihan', name: 'Pelatihan', slug: 'pelatihan', status: 'active' },
		tags: [{ id: 'tag-infra', name: 'Infrastruktur', slug: 'infrastruktur', status: 'active' }],
		status: 'published',
		publishedAt: '2026-12-25T01:00:00Z',
		archivedAt: null,
		createdAt: '2026-12-25T01:00:00Z',
		updatedAt: '2026-12-25T01:00:00Z'
	}
];

const TEST_AGENDA_EVENT: PortalEvent = {
	id: 'ev-agenda-1',
	slug: 'agenda-digital-marketing',
	title: 'Workshop Pemasaran Digital & E-Katalog Lokal UMKM Sulawesi Tengah',
	summary: 'Pelatihan pemasaran digital resmi.',
	description: '<p>Deskripsi resmi.</p>',
	startsAt: '2027-01-12T01:00:00Z',
	endsAt: '2027-01-12T05:00:00Z',
	isAllDay: false,
	timezone: 'Asia/Makassar',
	attendanceMode: 'hybrid',
	venueName: 'Gedung Pogombo',
	venueAddress: 'Jl. Sam Ratulangi No. 101, Palu',
	onlineUrl: 'https://zoom.us/j/111',
	organizer: 'Dinas Koperasi & UMKM',
	coverImageUrl: null,
	contactInfo: '0812-0000-0000',
	registrationUrl: 'https://daftar.sultengprov.go.id/agenda',
	featured: true,
	feeLabel: 'Gratis',
	regency: 'Kota Palu',
	imageAlt: null,
	capacity: 100,
	registeredCount: 40,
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
	updatedAt: '2026-12-20T00:00:00Z'
};

interface BeritaFetchOptions {
	articles?: PortalArticle[];
	categories?: PublicArticleCategory[];
	events?: PortalEvent[];
	articlesError?: boolean;
	eventsError?: boolean;
	onArticlesRequest?: () => Promise<Response> | null;
}

function createBeritaFetchMock(options: BeritaFetchOptions = {}) {
	const {
		articles = TEST_ARTICLES,
		categories = TEST_ARTICLE_CATEGORIES,
		events = [TEST_AGENDA_EVENT],
		articlesError = false,
		eventsError = false,
		onArticlesRequest
	} = options;

	return vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
		const req = input as Request;
		const url = new URL(req.url);

		if (url.pathname === '/api/v1/public/articles') {
			const custom = onArticlesRequest?.();
			if (custom) {
				return custom;
			}
			if (articlesError) {
				return new Response(JSON.stringify({ status: 500, title: 'Server Error' }), {
					status: 500,
					headers: { 'Content-Type': 'application/problem+json' }
				});
			}
			const categorySlug = url.searchParams.get('categorySlug');
			const tagSlug = url.searchParams.get('tagSlug');
			const filtered = articles.filter((item) => {
				if (categorySlug && item.category?.slug !== categorySlug) return false;
				if (tagSlug && !item.tags.some((t) => t.slug === tagSlug)) return false;
				return true;
			});
			return new Response(
				JSON.stringify({
					items: filtered,
					page: 1,
					pageSize: 20,
					totalItems: filtered.length,
					totalPages: filtered.length > 0 ? 1 : 0
				}),
				{ status: 200, headers: { 'Content-Type': 'application/json' } }
			);
		}

		const articleDetailMatch = /^\/api\/v1\/public\/articles\/([^/]+)$/.exec(url.pathname);
		if (articleDetailMatch?.[1]) {
			const found = articles.find((item) => item.slug === articleDetailMatch[1]);
			if (!found) {
				return new Response(JSON.stringify({ status: 404, title: 'Not Found' }), {
					status: 404,
					headers: { 'Content-Type': 'application/problem+json' }
				});
			}
			return new Response(
				JSON.stringify({
					...found,
					embeddedEvents: [],
					relatedArticles: [],
					prevArticle: null,
					nextArticle: null
				}),
				{ status: 200, headers: { 'Content-Type': 'application/json' } }
			);
		}

		if (
			url.pathname === '/api/v1/public/categories' &&
			url.searchParams.get('contentType') === 'article'
		) {
			return new Response(JSON.stringify({ items: categories }), {
				status: 200,
				headers: { 'Content-Type': 'application/json' }
			});
		}

		if (url.pathname === '/api/v1/public/events') {
			if (eventsError) {
				return new Response(JSON.stringify({ status: 500, title: 'Server Error' }), {
					status: 500,
					headers: { 'Content-Type': 'application/problem+json' }
				});
			}
			return new Response(
				JSON.stringify({
					items: events,
					page: 1,
					pageSize: 5,
					totalItems: events.length,
					totalPages: 1
				}),
				{ status: 200, headers: { 'Content-Type': 'application/json' } }
			);
		}

		const detailMatch = /^\/api\/v1\/public\/events\/([^/]+)$/.exec(url.pathname);
		if (detailMatch?.[1]) {
			const match = events.find((ev) => ev.slug === detailMatch[1]);
			if (match) {
				return new Response(JSON.stringify(match), {
					status: 200,
					headers: { 'Content-Type': 'application/json' }
				});
			}
		}

		return new Response(JSON.stringify({ status: 401 }), {
			status: 401,
			headers: { 'Content-Type': 'application/problem+json' }
		});
	});
}

describe('Public news, agenda, and policy consultation page (/berita)', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('renders hero, live press releases with lead featured card and computed read time, agendas, and policy consultation inside .portal-theme', async () => {
		const { container, router } = renderPortalApp('/berita', {
			fetchMock: createBeritaFetchMock()
		});

		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: /Siaran pers, jadwal, dan uji publik kebijakan/i
			})
		).toBeInTheDocument();

		expect(container.querySelector('.portal-theme')).toBeInTheDocument();

		const meta = router.state.matches
			.flatMap((match) => match.meta ?? [])
			.filter((item): item is NonNullable<typeof item> => Boolean(item));
		expect(meta.some((m) => 'title' in m && String(m.title).includes('Berita'))).toBe(true);
		expect(
			meta.some(
				(m) =>
					'name' in m &&
					m.name === 'description' &&
					'content' in m &&
					String(m.content).includes('Raperda')
			)
		).toBe(true);

		expect(screen.getByRole('button', { name: 'Kalender & Acara Daerah' })).toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Video & Foto Kegiatan' })).toBeInTheDocument();
		expect(await screen.findByTestId('news-count')).toHaveTextContent(
			'Menampilkan 3 publikasi resmi PPID'
		);

		const leadCard = screen.getByTestId('news-lead-article');
		expect(
			within(leadCard).getByText('Rapat Koordinasi Penguatan Koperasi Kelurahan')
		).toBeInTheDocument();
		expect(within(leadCard).getByText('2 menit baca')).toBeInTheDocument();
		expect(within(leadCard).getByText('Biro Ekonomi Setda', { exact: false })).toBeInTheDocument();

		expect(screen.getByText(/Jam Pelayanan Resmi/i)).toBeInTheDocument();
		expect(screen.getByText(/Jadwal Pelatihan & Forum Publik/i)).toBeInTheDocument();
		expect(
			screen.getByRole('heading', {
				name: /Beri masukan sebelum peraturan daerah disahkan/i
			})
		).toBeInTheDocument();

		const nav = screen.getByRole('navigation', { name: 'Navigasi portal utama' });
		expect(within(nav).getByRole('button', { name: 'Berita & Agenda' })).toHaveAttribute(
			'aria-current',
			'page'
		);
	});

	it('filters press releases by live category tabs, navigates to article detail and event detail, and confirms link sharing', async () => {
		const user = userEvent.setup();
		const { router } = renderPortalApp('/berita', {
			fetchMock: createBeritaFetchMock()
		});

		await screen.findByTestId('news-lead-article');

		const filterGroup = screen.getByRole('group', { name: 'Saring berita dan informasi' });
		await user.click(within(filterGroup).getByRole('button', { name: 'Pengumuman' }));
		await waitFor(() => {
			expect(screen.getByTestId('news-count')).toHaveTextContent(
				'Menampilkan 1 publikasi resmi PPID'
			);
		});
		expect(router.state.location.searchStr).toContain('category=pengumuman');
		expect(screen.getByText(/Pemutihan Denda Pajak Kendaraan Bermotor 2026/i)).toBeInTheDocument();
		expect(screen.getByText('1 menit baca')).toBeInTheDocument();

		await user.click(within(filterGroup).getByRole('button', { name: 'Pelatihan' }));
		await waitFor(() => {
			expect(screen.getByTestId('news-count')).toHaveTextContent(
				'Menampilkan 1 publikasi resmi PPID'
			);
		});
		expect(
			screen.getByText(/Pelatihan Transformasi Digital OPD Sulawesi Tengah/i)
		).toBeInTheDocument();

		await user.click(within(filterGroup).getByRole('button', { name: 'Semua' }));
		await waitFor(() => {
			expect(screen.getByTestId('news-count')).toHaveTextContent(
				'Menampilkan 3 publikasi resmi PPID'
			);
		});

		await user.click(screen.getByRole('button', { name: 'Bagikan' }));
		expect(await screen.findByRole('button', { name: 'Tautan Disalin' })).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Baca Siaran Pers' }));
		expect(await screen.findByTestId('article-detail-page')).toBeInTheDocument();
		expect(router.state.location.pathname).toBe('/berita/rakor-koperasi-desa-2026');
		expect(
			screen.getByRole('heading', {
				level: 1,
				name: /Rapat Koordinasi Penguatan Koperasi Kelurahan/i
			})
		).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Daftar Berita' }));
		await screen.findByTestId('news-lead-article');

		await user.click(
			screen.getByRole('button', {
				name: /Workshop Pemasaran Digital & E-Katalog Lokal UMKM Sulawesi Tengah/i
			})
		);
		expect(await screen.findByTestId('event-detail-page')).toBeInTheDocument();
		expect(router.state.location.pathname).toBe('/acara/agenda-digital-marketing');
		expect(
			screen.getByRole('heading', {
				level: 1,
				name: /Workshop Pemasaran Digital & E-Katalog Lokal UMKM Sulawesi Tengah/i
			})
		).toBeInTheDocument();
	});

	it('filters articles by tag query parameter and allows clearing the active tag', async () => {
		const user = userEvent.setup();
		const { router } = renderPortalApp('/berita?tag=infrastruktur', {
			fetchMock: createBeritaFetchMock()
		});

		const tagChip = await screen.findByTestId('active-tag-filter');
		expect(tagChip).toHaveTextContent('infrastruktur');
		expect(await screen.findByTestId('news-count')).toHaveTextContent(
			'Menampilkan 1 publikasi resmi PPID'
		);
		expect(
			screen.getByText(/Pelatihan Transformasi Digital OPD Sulawesi Tengah/i)
		).toBeInTheDocument();

		await user.click(within(tagChip).getByRole('button', { name: /Hapus filter tag/i }));
		await waitFor(() => {
			expect(router.state.location.searchStr).not.toContain('tag=');
			expect(screen.getByTestId('news-count')).toHaveTextContent(
				'Menampilkan 3 publikasi resmi PPID'
			);
		});
	});

	it('renders Indonesian empty and error states for articles with no mock fallback', async () => {
		renderPortalApp('/berita', { fetchMock: createBeritaFetchMock({ articles: [] }) });
		expect(await screen.findByTestId('news-empty-state')).toBeInTheDocument();
		expect(
			screen.queryByText(/Rapat Koordinasi Penguatan Koperasi Kelurahan/i)
		).not.toBeInTheDocument();

		cleanup();

		renderPortalApp('/berita', { fetchMock: createBeritaFetchMock({ articlesError: true }) });
		expect(await screen.findByTestId('news-error-state')).toBeInTheDocument();
	});

	it('renders loading state on /berita while the public articles request is pending', async () => {
		let holdPending = false;
		let resolvePending!: (response: Response) => void;

		const { queryClient } = renderPortalApp('/berita', {
			fetchMock: createBeritaFetchMock({
				onArticlesRequest: () => {
					if (holdPending) {
						return new Promise<Response>((resolve) => {
							resolvePending = resolve;
						});
					}
					return null;
				}
			})
		});

		await screen.findByTestId('news-lead-article');

		holdPending = true;
		void queryClient.resetQueries({ queryKey: articleKeys.publicLists() });

		expect(await screen.findByText('Memuat publikasi resmi...')).toBeInTheDocument();

		holdPending = false;
		resolvePending(
			new Response(
				JSON.stringify({
					items: TEST_ARTICLES,
					page: 1,
					pageSize: 20,
					totalItems: TEST_ARTICLES.length,
					totalPages: 1
				}),
				{ status: 200, headers: { 'Content-Type': 'application/json' } }
			)
		);

		expect(await screen.findByTestId('news-lead-article')).toBeInTheDocument();
	});

	it('switches consultation topics, validates input, and records citizen feedback in-memory', async () => {
		const user = userEvent.setup();
		renderPortalApp('/berita', { fetchMock: createBeritaFetchMock() });

		await screen.findByTestId('consultation-comment-count');
		expect(screen.getByTestId('consultation-comment-count')).toHaveTextContent(
			'277 masukan warga tercatat'
		);

		await user.click(screen.getByRole('button', { name: 'Kirim Masukan Kebijakan' }));
		expect(screen.getByRole('alert')).toHaveTextContent(
			/Masukkan nama Anda atau inisial \(minimal 2 karakter\)/i
		);

		await user.type(screen.getByLabelText('Nama / Inisial Warga'), 'Rahmat Hidayat');
		await user.type(screen.getByLabelText('Masukan atau Usulan Pasal'), 'Pendek');
		await user.click(screen.getByRole('button', { name: 'Kirim Masukan Kebijakan' }));
		expect(screen.getByRole('alert')).toHaveTextContent(
			/Tuliskan masukan kebijakan minimal 15 karakter/i
		);

		await user.clear(screen.getByLabelText('Masukan atau Usulan Pasal'));
		await user.type(screen.getByLabelText('Unsur / Komunitas (Opsional)'), 'Kelompok Tani Sigi');
		await user.type(
			screen.getByLabelText('Masukan atau Usulan Pasal'),
			'Mohon prioritas rehabilitasi saluran irigasi tersier sebelum musim tanam berikutnya.'
		);
		await user.click(screen.getByRole('button', { name: 'Kirim Masukan Kebijakan' }));

		expect(screen.getByRole('status')).toHaveTextContent(
			/Masukan Anda telah ditambahkan ke daftar uji publik/i
		);
		expect(screen.getByTestId('consultation-comment-count')).toHaveTextContent(
			'278 masukan warga tercatat'
		);
		expect(
			screen.getByText(
				/Mohon prioritas rehabilitasi saluran irigasi tersier sebelum musim tanam berikutnya/i
			)
		).toBeInTheDocument();
		expect(screen.getByText(/Rahmat Hidayat · Kelompok Tani Sigi/i)).toBeInTheDocument();

		const topicGroup = screen.getByRole('group', { name: 'Pilih topik konsultasi publik' });
		await user.click(within(topicGroup).getByRole('button', { name: 'KONSUL-2026-02' }));
		expect(screen.getByTestId('consultation-comment-count')).toHaveTextContent(
			'419 masukan warga tercatat'
		);
		expect(screen.queryByRole('status')).not.toBeInTheDocument();
	});

	it('navigates between / and /berita via portal header and breadcrumb', async () => {
		const user = userEvent.setup();
		const { router } = renderPortalApp('/', { fetchMock: createBeritaFetchMock() });

		await screen.findByRole('heading', {
			level: 1,
			name: /Urus pajak, sekolah, izin, hingga cek APBD dalam satu pintu/i
		});

		const nav = screen.getByRole('navigation', { name: 'Navigasi portal utama' });
		const beritaTrigger = within(nav).getByRole('button', { name: 'Berita & Agenda' });
		await user.click(beritaTrigger);
		const panel = screen.getByRole('region', { name: 'Panel menu Berita & Agenda' });
		await user.click(
			within(panel).getByRole('link', { name: /Lihat halaman utama Berita & Agenda/i })
		);

		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: /Siaran pers, jadwal, dan uji publik kebijakan/i
			})
		).toBeInTheDocument();
		expect(router.state.location.pathname).toBe('/berita');
		expect(beritaTrigger).toHaveAttribute('aria-current', 'page');

		const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' });
		await user.click(within(breadcrumb).getByRole('link', { name: 'Beranda' }));

		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: /Urus pajak, sekolah, izin, hingga cek APBD dalam satu pintu/i
			})
		).toBeInTheDocument();
		expect(router.state.location.pathname).toBe('/');
	});

	it('renders Indonesian empty and error states in the news sidebar agenda when no events exist or API fails', async () => {
		renderPortalApp('/berita', { fetchMock: createBeritaFetchMock({ events: [] }) });
		expect(await screen.findByTestId('news-agenda-empty')).toBeInTheDocument();

		cleanup();

		renderPortalApp('/berita', { fetchMock: createBeritaFetchMock({ eventsError: true }) });
		expect(await screen.findByTestId('news-agenda-error')).toBeInTheDocument();
	});

	it('still displays Dibatalkan badge in the news sidebar agenda when a cancelled event has capacity set', async () => {
		const cancelledWithCapacity: PortalEvent = {
			...TEST_AGENDA_EVENT,
			id: 'ev-agenda-cancelled',
			slug: 'agenda-dibatalkan',
			title: 'Sosialisasi Dibatalkan',
			status: 'cancelled',
			capacity: 100,
			registeredCount: 25
		};
		renderPortalApp('/berita', {
			fetchMock: createBeritaFetchMock({ events: [cancelledWithCapacity] })
		});

		const agendaBtn = await screen.findByRole('button', { name: /Sosialisasi Dibatalkan/i });
		expect(within(agendaBtn).getByText('Dibatalkan')).toBeInTheDocument();
		expect(within(agendaBtn).queryByText(/Sisa/i)).not.toBeInTheDocument();
	});
});
