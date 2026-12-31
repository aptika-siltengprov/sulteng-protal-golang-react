import { cleanup, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { PortalArticle, PublicArticleDetailResponse } from '@/features/articles';
import type { PortalEvent } from '@/features/events';
import { renderPortalApp } from './-portal-test-utils';

function makeArticleSummary(overrides: Partial<PortalArticle> = {}): PortalArticle {
	return {
		id: 'art-summary-1',
		title: 'Publikasi Ringkas Daerah',
		slug: 'publikasi-ringkas-daerah',
		excerpt: 'Ringkasan publikasi resmi pemerintah daerah.',
		body: null,
		coverImageUrl: '/images/gov_hero.jpg',
		coverImageAlt: 'Foto kegiatan daerah',
		publishingUnit: 'Diskominfo Sulteng',
		featured: false,
		blocks: [],
		categoryId: 'cat-berita',
		category: {
			id: 'cat-berita',
			name: 'Berita',
			slug: 'berita',
			status: 'active'
		},
		tags: [],
		status: 'published',
		publishedAt: '2026-12-20T02:00:00Z',
		archivedAt: null,
		createdBy: null,
		updatedBy: null,
		createdAt: '2026-12-20T02:00:00Z',
		updatedAt: '2026-12-20T02:00:00Z',
		...overrides
	};
}

function makeEmbeddedEvent(overrides: Partial<PortalEvent> = {}): PortalEvent {
	return {
		id: 'evt-hydrated-1',
		title: 'Workshop Pemasaran Digital UMKM 2027',
		slug: 'workshop-pemasaran-digital-umkm-2027',
		summary: 'Pelatihan pemasaran digital terpadu bagi UMKM.',
		description: '<p>Rincian pelatihan UMKM.</p>',
		startsAt: '2027-02-20T01:00:00Z',
		endsAt: '2027-02-20T05:00:00Z',
		isAllDay: false,
		timezone: 'Asia/Makassar',
		attendanceMode: 'hybrid',
		venueName: 'Gedung Pogombo',
		venueAddress: 'Jl. Sam Ratulangi No. 101, Palu',
		onlineUrl: 'https://zoom.us/j/11223344',
		organizer: 'Dinas Koperasi & UMKM Sulteng',
		coverImageUrl: '/images/gov_event.jpg',
		contactInfo: '0812-3333-4444',
		registrationUrl: 'https://daftar.sultengprov.go.id/umkm',
		featured: true,
		feeLabel: 'Gratis',
		regency: 'Kota Palu',
		imageAlt: 'Peserta workshop UMKM',
		capacity: 100,
		registeredCount: 30,
		rundown: [],
		speakers: [],
		requirements: [],
		benefits: [],
		relatedArticleId: null,
		relatedArticle: null,
		categoryId: 'cat-evt',
		category: {
			id: 'cat-evt',
			name: 'Pelatihan',
			slug: 'pelatihan',
			status: 'active'
		},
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

const RELATED_ARTICLE = makeArticleSummary({
	id: 'art-rel-1',
	slug: 'beasiswa-berani-cerdas-2026',
	title: 'Beasiswa BERANI Cerdas 2026 Resmi Dibuka'
});

const PREV_ARTICLE = makeArticleSummary({
	id: 'art-prev-1',
	slug: 'artikel-sebelumnya',
	title: 'Laporan Realisasi APBD Triwulan III'
});

const NEXT_ARTICLE = makeArticleSummary({
	id: 'art-next-1',
	slug: 'artikel-berikutnya',
	title: 'Jadwal Pelayanan MPP Akhir Tahun'
});

const HYDRATED_ARTICLE: PublicArticleDetailResponse = {
	...makeArticleSummary({
		id: 'art-live-1',
		slug: 'rakor-koperasi-desa-2026',
		title: 'Rapat Koordinasi Penguatan Koperasi Kelurahan 2026',
		excerpt: 'Integrasi data koperasi desa dengan sistem verifikasi KUR elektronik.',
		publishingUnit: 'PPID Pelaksana Diskominfo',
		coverImageUrl: '/images/umkm_summit.jpg',
		coverImageAlt: 'Peserta rapat koordinasi koperasi Sulawesi Tengah',
		featured: true,
		tags: [
			{ id: 'tag-1', name: 'Koperasi', slug: 'koperasi', status: 'active' },
			{ id: 'tag-2', name: 'UMKM', slug: 'umkm', status: 'active' }
		],
		blocks: [
			{
				id: 'blk-text-1',
				type: 'text',
				indexLabel: '01',
				heading: 'Arah Kebijakan Daerah',
				lead: true,
				dropCap: true,
				paragraphs: ['Pemerintah provinsi memperkuat integrasi data koperasi di 13 kabupaten/kota.']
			},
			{
				id: 'blk-quote-1',
				type: 'quote',
				quote: 'Data terpadu mempercepat akses pembiayaan produktif.',
				speaker: 'Dr. Suryadi',
				role: 'Kepala Dinas Koperasi',
				institution: 'Pemprov Sulteng'
			},
			{
				id: 'blk-callout-1',
				type: 'callout',
				tone: 'notice',
				eyebrow: 'Pengumuman',
				title: 'Batas Verifikasi Koperasi',
				body: 'Seluruh berkas diverifikasi paling lambat akhir bulan.'
			},
			{
				id: 'blk-list-1',
				type: 'list',
				title: 'Tahapan Verifikasi',
				ordered: true,
				items: [{ label: 'Tahap 1', text: 'Pendaftaran melalui sistem terpadu.' }]
			},
			{
				id: 'blk-image-1',
				type: 'image',
				image: {
					id: 'img-1',
					src: '/images/doc1.jpg',
					alt: 'Foto sesi diskusi',
					orientation: 'landscape',
					caption: 'Diskusi panel perwakilan kabupaten/kota.'
				}
			},
			{
				id: 'blk-grid-1',
				type: 'image-grid',
				title: 'Galeri Kegiatan',
				layout: 'grid-2',
				items: [
					{ id: 'g-1', src: '/images/g1.jpg', alt: 'Galeri satu', orientation: 'landscape' },
					{ id: 'g-2', src: '/images/g2.jpg', alt: 'Galeri dua', orientation: 'landscape' }
				]
			},
			{
				id: 'blk-carousel-1',
				type: 'image-carousel',
				title: 'Dokumentasi Lapangan',
				slides: [
					{ id: 'c-1', src: '/images/c1.jpg', alt: 'Slide satu', orientation: 'landscape' },
					{ id: 'c-2', src: '/images/c2.jpg', alt: 'Slide dua', orientation: 'portrait' }
				]
			},
			{
				id: 'blk-file-1',
				type: 'file',
				title: 'Dokumen Lampiran',
				files: [
					{
						id: 'file-1',
						code: 'DOC-01/2026',
						title: 'Panduan Integrasi KUR Koperasi',
						format: 'PDF',
						sizeLabel: '1,8 MB',
						updatedAt: '20 Des 2026',
						unit: 'Dinas Koperasi',
						summary: 'Panduan teknis bagi pengelola koperasi.',
						downloadFilename: 'panduan-kur-2026.pdf',
						downloadUrl: 'https://cdn.sultengprov.go.id/files/panduan-kur-2026.pdf'
					}
				]
			},
			{
				id: 'blk-table-1',
				type: 'table',
				title: 'Target Koperasi per Wilayah',
				columns: [
					{ key: 'wilayah', label: 'Wilayah' },
					{ key: 'target', label: 'Target', numeric: true, align: 'right' }
				],
				rows: [{ wilayah: 'Kota Palu', target: '150' }]
			},
			{
				id: 'blk-video-1',
				type: 'video',
				title: 'Rekaman Rapat Koordinasi',
				caption: 'Ringkasan arahan pimpinan.',
				sourceType: 'youtube',
				url: 'https://www.youtube.com/watch?v=M7lc1UVf-VE',
				orientation: 'landscape',
				durationLabel: '04:15',
				poster: '/images/video.jpg',
				posterAlt: 'Poster rekaman rapat'
			},
			{
				id: 'blk-event-1',
				type: 'event',
				title: 'Agenda Pendampingan Terkait',
				layout: 'featured',
				eventIds: ['evt-hydrated-1']
			},
			{
				id: 'blk-divider-1',
				type: 'divider',
				label: 'Akhir Laporan'
			}
		]
	}),
	embeddedEvents: [makeEmbeddedEvent()],
	relatedArticles: [RELATED_ARTICLE],
	prevArticle: PREV_ARTICLE,
	nextArticle: NEXT_ARTICLE
};

const LEGACY_ARTICLE: PublicArticleDetailResponse = {
	...makeArticleSummary({
		id: 'art-legacy-1',
		slug: 'artikel-warisan-html',
		title: 'Pengumuman Warisan Berbasis HTML',
		excerpt: 'Contoh artikel lama tanpa blok dinamis.',
		blocks: [],
		body: '<h2>Subjudul Warisan</h2><p>Isi <strong>HTML lama</strong> tetap terbaca rapi.</p>'
	}),
	embeddedEvents: [],
	relatedArticles: [RELATED_ARTICLE],
	prevArticle: null,
	nextArticle: null
};

function createArticleDetailFetchMock(options?: {
	articlesBySlug?: Record<string, PublicArticleDetailResponse>;
	suggestedList?: PortalArticle[];
	failWithStatus?: number;
}) {
	const articlesBySlug = options?.articlesBySlug ?? {
		[HYDRATED_ARTICLE.slug]: HYDRATED_ARTICLE,
		[LEGACY_ARTICLE.slug]: LEGACY_ARTICLE
	};
	const suggestedList = options?.suggestedList ?? [RELATED_ARTICLE, PREV_ARTICLE, NEXT_ARTICLE];

	return vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
		const req = input as Request;
		const url = new URL(req.url);

		if (url.pathname === '/api/v1/auth/me') {
			return new Response(JSON.stringify({ status: 401 }), {
				status: 401,
				headers: { 'Content-Type': 'application/problem+json' }
			});
		}

		if (url.pathname === '/api/v1/public/categories') {
			return new Response(
				JSON.stringify({
					items: [],
					page: 1,
					pageSize: 50,
					totalItems: 0,
					totalPages: 1
				}),
				{ status: 200, headers: { 'Content-Type': 'application/json' } }
			);
		}

		if (url.pathname === '/api/v1/public/events') {
			return new Response(
				JSON.stringify({
					items: [],
					page: 1,
					pageSize: 5,
					totalItems: 0,
					totalPages: 1
				}),
				{ status: 200, headers: { 'Content-Type': 'application/json' } }
			);
		}

		if (url.pathname === '/api/v1/public/articles') {
			return new Response(
				JSON.stringify({
					items: suggestedList,
					page: 1,
					pageSize: 20,
					totalItems: suggestedList.length,
					totalPages: 1
				}),
				{ status: 200, headers: { 'Content-Type': 'application/json' } }
			);
		}

		const match = /^\/api\/v1\/public\/articles\/([^/]+)$/.exec(url.pathname);
		if (match?.[1]) {
			if (options?.failWithStatus) {
				return new Response(
					JSON.stringify({ status: options.failWithStatus, title: 'Server Error' }),
					{
						status: options.failWithStatus,
						headers: { 'Content-Type': 'application/problem+json' }
					}
				);
			}
			const found = articlesBySlug[match[1]];
			if (!found) {
				return new Response(JSON.stringify({ status: 404, title: 'Not Found' }), {
					status: 404,
					headers: { 'Content-Type': 'application/problem+json' }
				});
			}
			return new Response(JSON.stringify(found), {
				status: 200,
				headers: { 'Content-Type': 'application/json' }
			});
		}

		return new Response(null, { status: 404 });
	});
}

describe('Public article detail route (/berita/$slug)', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('renders hydrated article detail, metadata, tags, cover lightbox, 12 blocks, real file downloadUrl, embedded event, sidebar, and prev/next nav', async () => {
		const user = userEvent.setup();
		const { container, router } = renderPortalApp('/berita/rakor-koperasi-desa-2026', {
			fetchMock: createArticleDetailFetchMock()
		});

		const detailPage = await screen.findByTestId('article-detail-page');
		expect(detailPage).toHaveAttribute('data-article-id', 'rakor-koperasi-desa-2026');
		expect(container.querySelector('.portal-theme')).toBeInTheDocument();

		expect(
			screen.getByRole('heading', {
				level: 1,
				name: /Rapat Koordinasi Penguatan Koperasi Kelurahan 2026/i
			})
		).toBeInTheDocument();

		const meta = router.state.matches
			.flatMap((match) => match.meta ?? [])
			.filter((item): item is NonNullable<typeof item> => Boolean(item));
		expect(
			meta.some((m) => 'title' in m && String(m.title).includes('Rapat Koordinasi Penguatan'))
		).toBe(true);

		expect(screen.getAllByText(/PPID Pelaksana Diskominfo/i).length).toBeGreaterThanOrEqual(2);
		expect(screen.getByText(/menit baca/i)).toBeInTheDocument();

		const blocksContainer = screen.getByTestId('article-blocks-container');
		expect(blocksContainer).toBeInTheDocument();
		expect(screen.getByRole('navigation', { name: 'Daftar isi artikel' })).toBeInTheDocument();

		const downloadLink = within(blocksContainer).getByRole('link', {
			name: /Unduh berkas Panduan Integrasi KUR Koperasi/i
		});
		expect(downloadLink).toHaveAttribute(
			'href',
			'https://cdn.sultengprov.go.id/files/panduan-kur-2026.pdf'
		);

		const sidebar = screen.getByRole('complementary', {
			name: /Navigasi isi dan informasi publikasi/i
		});
		expect(within(sidebar).getByText('12 Blok')).toBeInTheDocument();
		expect(
			within(sidebar).getByText('Beasiswa BERANI Cerdas 2026 Resmi Dibuka')
		).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: /Perbesar foto utama/i }));
		const lightbox = await screen.findByRole('dialog');
		await user.click(within(lightbox).getByRole('button', { name: 'Tutup penampil gambar' }));
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

		const footerNav = screen.getByRole('navigation', {
			name: 'Navigasi artikel sebelumnya dan berikutnya'
		});
		expect(within(footerNav).getByText('Laporan Realisasi APBD Triwulan III')).toBeInTheDocument();
		expect(within(footerNav).getByText('Jadwal Pelayanan MPP Akhir Tahun')).toBeInTheDocument();

		const eventRegion = screen.getByRole('region', { name: 'Agenda Pendampingan Terkait' });
		await user.click(within(eventRegion).getByRole('button', { name: /Buka Halaman Acara/i }));
		await waitFor(() => {
			expect(router.state.location.pathname).toBe('/acara/workshop-pemasaran-digital-umkm-2027');
		});
	});

	it('navigates to /berita filtered by tag when a tag chip is clicked', async () => {
		const user = userEvent.setup();
		const { router } = renderPortalApp('/berita/rakor-koperasi-desa-2026', {
			fetchMock: createArticleDetailFetchMock()
		});

		await screen.findByTestId('article-detail-page');
		await user.click(screen.getByRole('button', { name: '#Koperasi' }));

		await waitFor(() => {
			expect(router.state.location.pathname).toBe('/berita');
			expect(router.state.location.search).toEqual({ tag: 'koperasi' });
		});
	});

	it('falls back cleanly to sanitized HTML body for legacy articles with empty blocks', async () => {
		renderPortalApp('/berita/artikel-warisan-html', {
			fetchMock: createArticleDetailFetchMock()
		});

		await screen.findByTestId('article-detail-page');
		const legacyBody = screen.getByTestId('article-legacy-body');
		expect(legacyBody).toBeInTheDocument();
		expect(within(legacyBody).getByText('Subjudul Warisan')).toBeInTheDocument();
		expect(within(legacyBody).getByText('HTML lama')).toBeInTheDocument();
		expect(
			screen.queryByRole('navigation', { name: 'Daftar isi artikel' })
		).not.toBeInTheDocument();
	});

	it('renders the 404 state with suggested live published articles for unknown slugs', async () => {
		const user = userEvent.setup();
		const { router } = renderPortalApp('/berita/tidak-ditemukan-xyz', {
			fetchMock: createArticleDetailFetchMock()
		});

		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: /tidak tersedia/i
			})
		).toBeInTheDocument();
		expect(screen.getByText(/404 · Artikel Tidak Ditemukan/i)).toBeInTheDocument();
		expect(screen.getByText('Beasiswa BERANI Cerdas 2026 Resmi Dibuka')).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Kembali ke Daftar Berita' }));
		await screen.findByTestId('news-count');
		expect(router.state.location.pathname).toBe('/berita');
	});

	it('renders custom category names verbatim in breadcrumb and hero without coercing to Berita', async () => {
		const customCategoryArticle: PublicArticleDetailResponse = {
			...HYDRATED_ARTICLE,
			slug: 'perda-digital-2026',
			categoryId: 'cat-kebijakan',
			category: {
				id: 'cat-kebijakan',
				name: 'Kebijakan',
				slug: 'kebijakan',
				status: 'active'
			}
		};

		renderPortalApp('/berita/perda-digital-2026', {
			fetchMock: createArticleDetailFetchMock({
				articlesBySlug: { [customCategoryArticle.slug]: customCategoryArticle }
			})
		});

		const detailPage = await screen.findByTestId('article-detail-page');

		const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb artikel' });
		expect(within(breadcrumb).getByText('Kebijakan')).toBeInTheDocument();

		const header = detailPage.querySelector('header');
		expect(header).not.toBeNull();
		expect(within(header!).getByText('Kebijakan')).toBeInTheDocument();
	});

	it('renders an Indonesian error state when the API fails with a non-404 status', async () => {
		renderPortalApp('/berita/rakor-koperasi-desa-2026', {
			fetchMock: createArticleDetailFetchMock({ failWithStatus: 500 })
		});

		expect(await screen.findByTestId('article-detail-error-state')).toBeInTheDocument();
		expect(screen.getByText(/Gagal memuat detail artikel/i)).toBeInTheDocument();
	});
});
