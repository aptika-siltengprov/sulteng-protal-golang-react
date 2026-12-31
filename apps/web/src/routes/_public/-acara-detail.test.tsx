import { cleanup, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { PortalEvent } from '@/features/events';
import { renderPortalApp } from './-portal-test-utils';

function makeEvent(overrides: Partial<PortalEvent>): PortalEvent {
	return {
		id: '00000000-0000-0000-0000-000000000001',
		title: 'Workshop Pemasaran Digital UMKM Sulawesi Tengah',
		slug: 'workshop-pemasaran-digital-umkm-sulawesi-tengah-2027-gelombang-satu',
		summary: 'Pelatihan pemasaran digital dan onboarding e-katalog lokal.',
		description: '<p><strong>Materi resmi</strong> untuk pelaku UMKM daerah.</p>',
		startsAt: '2027-02-20T01:00:00Z',
		endsAt: '2027-02-20T05:00:00Z',
		isAllDay: false,
		timezone: 'Asia/Makassar',
		attendanceMode: 'hybrid',
		venueName: 'Gedung Pogombo',
		venueAddress: 'Jl. Sam Ratulangi No. 101, Palu',
		onlineUrl: 'https://zoom.us/j/123456789',
		organizer: 'Dinas Koperasi & UMKM Sulteng',
		coverImageUrl: '/images/gov_event.jpg',
		contactInfo: 'Bidang Pemberdayaan · 0812-3333-4444',
		registrationUrl: 'https://daftar.sultengprov.go.id/umkm',
		featured: true,
		feeLabel: 'Gratis',
		regency: 'Kota Palu',
		imageAlt: 'Peserta pelatihan UMKM di Gedung Pogombo',
		capacity: 100,
		registeredCount: 40,
		rundown: [
			{ time: '09.00–10.00', title: 'Pembukaan Resmi', speaker: 'Kepala Dinas', note: 'Lantai 2' }
		],
		speakers: [{ name: 'Budi Santoso', role: 'Narasumber Utama', institution: 'Kemenkop UKM' }],
		requirements: ['Membawa KTP asli'],
		benefits: ['Sertifikat elektronik'],
		relatedArticleId: 'art-1',
		relatedArticle: {
			id: 'art-1',
			slug: 'rakor-koperasi-desa-2026',
			title: 'Rakor Koperasi Desa 2026'
		},
		categoryId: 'cat-1',
		category: {
			id: 'cat-1',
			name: 'Pelatihan & UMKM',
			slug: 'pelatihan-umkm',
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

const FULL_EVENT = makeEvent({});
const OPEN_MINIMAL_EVENT = makeEvent({
	id: '00000000-0000-0000-0000-000000000002',
	slug: 'acara-terbuka-umum',
	title: 'Sosialisasi Pelayanan Publik Terpadu',
	summary: 'Sosialisasi terbuka tanpa pendaftaran daring.',
	description: '<p>Terbuka bagi seluruh masyarakat.</p>',
	onlineUrl: null,
	registrationUrl: null,
	imageAlt: null,
	capacity: null,
	registeredCount: 0,
	rundown: [],
	speakers: [],
	requirements: [],
	benefits: [],
	relatedArticleId: null,
	relatedArticle: null
});
const FULL_CAPACITY_EVENT = makeEvent({
	id: '00000000-0000-0000-0000-000000000003',
	slug: 'acara-kuota-penuh',
	title: 'Klinik Perizinan OSS Batch 1',
	capacity: 50,
	registeredCount: 50,
	registrationUrl: 'https://daftar.sultengprov.go.id/oss'
});
const CANCELLED_EVENT = makeEvent({
	id: '00000000-0000-0000-0000-000000000004',
	slug: 'acara-dibatalkan',
	title: 'Festival Budaya Teluk Palu',
	status: 'cancelled',
	cancellationReason: 'Penyesuaian jadwal karena cuaca ekstrem.'
});
const PAST_EVENT = makeEvent({
	id: '00000000-0000-0000-0000-000000000005',
	slug: 'acara-selesai',
	title: 'Forum Evaluasi Kinerja OPD 2025',
	startsAt: '2025-01-10T01:00:00Z',
	endsAt: '2025-01-10T05:00:00Z',
	registrationUrl: 'https://daftar.sultengprov.go.id/evaluasi'
});

const ALL_EVENTS = [
	FULL_EVENT,
	OPEN_MINIMAL_EVENT,
	FULL_CAPACITY_EVENT,
	CANCELLED_EVENT,
	PAST_EVENT
];

function createDetailFetchMock(events: PortalEvent[] = ALL_EVENTS) {
	return vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
		const req = input as Request;
		const url = new URL(req.url);
		if (url.pathname === '/api/v1/auth/me') {
			return new Response(JSON.stringify({ status: 401 }), {
				status: 401,
				headers: { 'Content-Type': 'application/problem+json' }
			});
		}
		if (url.pathname === '/api/v1/public/events') {
			return new Response(
				JSON.stringify({
					items: events,
					page: 1,
					pageSize: 50,
					totalItems: events.length,
					totalPages: 1
				}),
				{ status: 200, headers: { 'Content-Type': 'application/json' } }
			);
		}
		const match = /^\/api\/v1\/public\/events\/([^/]+)$/.exec(url.pathname);
		if (match?.[1]) {
			const found = events.find((ev) => ev.slug === match[1]);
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

describe('Public event detail route (/acara/$slug)', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('renders metadata, truncated slug breadcrumb, sanitized HTML, structured sections, external CTA, related article, and nav', async () => {
		const user = userEvent.setup();
		const { router } = renderPortalApp(`/acara/${FULL_EVENT.slug}`, {
			fetchMock: createDetailFetchMock()
		});

		expect(await screen.findByTestId('event-detail-page')).toBeInTheDocument();

		const meta = router.state.matches
			.flatMap((m) => m.meta ?? [])
			.filter((m): m is NonNullable<typeof m> => Boolean(m));
		expect(meta.some((m) => 'title' in m && String(m.title).includes(FULL_EVENT.title))).toBe(true);
		expect(
			meta.some(
				(m) =>
					'name' in m &&
					m.name === 'description' &&
					'content' in m &&
					m.content === FULL_EVENT.summary
			)
		).toBe(true);

		const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb acara' });
		expect(within(breadcrumb).getByText(/…$/)).toBeInTheDocument();

		expect(screen.getByText('Materi resmi')).toBeInTheDocument();
		expect(screen.getByRole('link', { name: 'https://zoom.us/j/123456789' })).toHaveAttribute(
			'target',
			'_blank'
		);
		expect(screen.getByText('Pembukaan Resmi')).toBeInTheDocument();
		expect(screen.getByText('Budi Santoso')).toBeInTheDocument();
		expect(screen.getByText('Membawa KTP asli')).toBeInTheDocument();
		expect(screen.getByText('Sertifikat elektronik')).toBeInTheDocument();

		expect(screen.getByText('Dinas Koperasi & UMKM Sulteng')).toBeInTheDocument();
		expect(screen.getByText('Bidang Pemberdayaan · 0812-3333-4444')).toBeInTheDocument();
		expect(screen.getByText(/Kota Palu/)).toBeInTheDocument();
		expect(
			screen.getByText('40 terdaftar · Sisa 60 dari 100 kursi (40% terisi)')
		).toBeInTheDocument();

		const imgs = screen.getAllByAltText('Peserta pelatihan UMKM di Gedung Pogombo');
		expect(imgs.length).toBeGreaterThanOrEqual(1);

		const aside = screen.getByRole('complementary', { name: /Pendaftaran peserta acara/i });
		const externalCta = within(aside).getByRole('link', { name: /Daftar Sekarang/i });
		expect(externalCta).toHaveAttribute('href', FULL_EVENT.registrationUrl);
		expect(externalCta).toHaveAttribute('target', '_blank');
		expect(externalCta).toHaveAttribute('rel', 'noopener noreferrer');

		const relatedBtn = within(aside).getByRole('button', { name: /Baca Artikel Terkait/i });
		await user.click(relatedBtn);
		await waitFor(() => {
			expect(router.state.location.pathname).toBe('/berita/rakor-koperasi-desa-2026');
		});
	});

	it('hides empty sections, seat bar, related article link, and shows open-for-public card when registrationUrl is empty', async () => {
		renderPortalApp(`/acara/${OPEN_MINIMAL_EVENT.slug}`, {
			fetchMock: createDetailFetchMock()
		});

		expect(await screen.findByTestId('event-detail-page')).toBeInTheDocument();
		expect(
			screen.queryByRole('heading', { name: /Jadwal sesi & agenda/i })
		).not.toBeInTheDocument();
		expect(screen.queryByRole('heading', { name: /Pembicara resmi/i })).not.toBeInTheDocument();
		expect(screen.queryByRole('heading', { name: /Persyaratan Peserta/i })).not.toBeInTheDocument();
		expect(screen.queryByRole('heading', { name: /Manfaat & Fasilitas/i })).not.toBeInTheDocument();
		expect(screen.queryByText(/kursi/i)).not.toBeInTheDocument();
		expect(screen.queryByText(/terdaftar/i)).not.toBeInTheDocument();
		expect(screen.queryByRole('button', { name: /Baca Artikel Terkait/i })).not.toBeInTheDocument();
		expect(screen.getByText(/Terbuka untuk Umum · Tanpa Pendaftaran Daring/i)).toBeInTheDocument();
		expect(screen.getByAltText(OPEN_MINIMAL_EVENT.title)).toBeInTheDocument();
	});

	it('shows Kuota Penuh notice and hides registration CTA when capacity is reached', async () => {
		renderPortalApp(`/acara/${FULL_CAPACITY_EVENT.slug}`, {
			fetchMock: createDetailFetchMock()
		});

		expect(await screen.findByTestId('event-detail-page')).toBeInTheDocument();
		const aside = screen.getByRole('complementary', { name: /Pendaftaran peserta acara/i });
		expect(within(aside).getByText('Kuota Penuh')).toBeInTheDocument();
		expect(within(aside).queryByRole('link', { name: /Daftar Sekarang/i })).not.toBeInTheDocument();
	});

	it('shows Acara Telah Selesai notice and hides registration CTA for past events with registrationUrl', async () => {
		renderPortalApp(`/acara/${PAST_EVENT.slug}`, {
			fetchMock: createDetailFetchMock()
		});

		expect(await screen.findByTestId('event-detail-page')).toBeInTheDocument();
		const aside = screen.getByRole('complementary', { name: /Pendaftaran peserta acara/i });
		expect(within(aside).getByText('Acara Telah Selesai')).toBeInTheDocument();
		expect(screen.queryByRole('link', { name: /Daftar Sekarang/i })).not.toBeInTheDocument();
	});

	it('shows cancellation banner and hides registration CTA and .ics download for cancelled events', async () => {
		renderPortalApp(`/acara/${CANCELLED_EVENT.slug}`, {
			fetchMock: createDetailFetchMock()
		});

		expect(await screen.findByTestId('event-detail-page')).toBeInTheDocument();
		expect(screen.getByTestId('event-cancellation-banner')).toHaveTextContent(
			'Penyesuaian jadwal karena cuaca ekstrem.'
		);
		expect(screen.queryByRole('button', { name: /Simpan \.ICS/i })).not.toBeInTheDocument();
		expect(screen.queryByRole('link', { name: /Daftar Sekarang/i })).not.toBeInTheDocument();
	});

	it('navigates via Agenda Lainnya and prev/next buttons using live API data', async () => {
		const user = userEvent.setup();
		const { router } = renderPortalApp(`/acara/${OPEN_MINIMAL_EVENT.slug}`, {
			fetchMock: createDetailFetchMock()
		});

		expect(await screen.findByTestId('event-detail-page')).toBeInTheDocument();
		const nav = screen.getByRole('navigation', {
			name: 'Navigasi acara sebelumnya dan berikutnya'
		});
		await user.click(within(nav).getByRole('button', { name: /Acara Berikutnya/i }));
		await waitFor(() => {
			expect(router.state.location.pathname).toBe(`/acara/${FULL_CAPACITY_EVENT.slug}`);
		});
	});

	it('renders a not-found state for unknown event slugs', async () => {
		renderPortalApp('/acara/tidak-ditemukan', { fetchMock: createDetailFetchMock() });

		expect(await screen.findByText(/404 · Acara Tidak Ditemukan/i)).toBeInTheDocument();
	});

	it('renders a clean Indonesian error state when the API fails', async () => {
		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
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

		renderPortalApp('/acara/sesuatu', { fetchMock });

		expect(await screen.findByTestId('event-detail-error-state')).toBeInTheDocument();
		expect(screen.getByText(/Gagal memuat detail acara/i)).toBeInTheDocument();
	});
});
