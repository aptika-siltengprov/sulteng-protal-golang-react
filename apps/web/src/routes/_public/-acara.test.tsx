import { cleanup, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { PortalEvent, PublicEventCategory } from '@/features/events';
import { renderPortalApp } from './-portal-test-utils';

const TEST_CATEGORIES: PublicEventCategory[] = [
	{
		id: 'cat-1',
		name: 'Pelatihan & UMKM',
		slug: 'pelatihan-umkm',
		contentType: 'event',
		status: 'active',
		usageCount: 2,
		createdAt: '2026-12-01T00:00:00Z',
		updatedAt: '2026-12-01T00:00:00Z'
	},
	{
		id: 'cat-2',
		name: 'Forum & Uji Publik',
		slug: 'forum-uji-publik',
		contentType: 'event',
		status: 'active',
		usageCount: 1,
		createdAt: '2026-12-01T00:00:00Z',
		updatedAt: '2026-12-01T00:00:00Z'
	}
];

function makeEvent(overrides: Partial<PortalEvent>): PortalEvent {
	return {
		id: '00000000-0000-0000-0000-000000000001',
		title: 'Default Event',
		slug: 'default-event',
		summary: 'Ringkasan acara resmi pemerintah provinsi.',
		description: '<p>Detail acara resmi.</p>',
		startsAt: '2027-02-15T01:00:00Z',
		endsAt: '2027-02-15T05:00:00Z',
		isAllDay: false,
		timezone: 'Asia/Makassar',
		attendanceMode: 'in_person',
		venueName: 'Gedung Pogombo',
		venueAddress: 'Jl. Sam Ratulangi No. 101, Palu',
		onlineUrl: null,
		organizer: 'Diskominfo Sulteng',
		coverImageUrl: '/images/gov_event.jpg',
		contactInfo: 'Hubungi 0812-1111-2222',
		registrationUrl: 'https://daftar.sultengprov.go.id/default',
		featured: false,
		feeLabel: 'Gratis',
		regency: 'Kota Palu',
		imageAlt: null,
		capacity: 100,
		registeredCount: 25,
		rundown: [],
		speakers: [],
		requirements: [],
		benefits: [],
		relatedArticleId: null,
		relatedArticle: null,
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

const TEST_EVENTS: PortalEvent[] = [
	makeEvent({
		id: 'ev-1',
		slug: 'workshop-digital-umkm',
		title: 'Workshop Pemasaran Digital UMKM',
		startsAt: '2027-02-20T01:00:00Z',
		endsAt: '2027-02-20T05:00:00Z',
		attendanceMode: 'hybrid',
		featured: true,
		capacity: 100,
		registeredCount: 40
	}),
	makeEvent({
		id: 'ev-2',
		slug: 'uji-publik-raperda',
		title: 'Forum Uji Publik Raperda Sulawesi Tengah',
		startsAt: '2027-02-05T01:00:00Z',
		endsAt: '2027-02-05T04:00:00Z',
		attendanceMode: 'online',
		onlineUrl: 'https://zoom.us/j/999',
		venueName: null,
		venueAddress: null,
		featured: false,
		capacity: null,
		registeredCount: 0,
		registrationUrl: null,
		categoryId: 'cat-2',
		category: {
			id: 'cat-2',
			name: 'Forum & Uji Publik',
			slug: 'forum-uji-publik',
			status: 'active'
		}
	}),
	makeEvent({
		id: 'ev-3',
		slug: 'festival-batal',
		title: 'Festival Budaya Teluk Palu',
		startsAt: '2027-03-01T01:00:00Z',
		endsAt: '2027-03-01T08:00:00Z',
		status: 'cancelled',
		cancellationReason: 'Penyesuaian jadwal karena cuaca ekstrem.',
		featured: true,
		capacity: 200,
		registeredCount: 15
	})
];

function createEventsFetchMock(events: PortalEvent[] = TEST_EVENTS) {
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
			return new Response(JSON.stringify({ items: TEST_CATEGORIES }), {
				status: 200,
				headers: { 'Content-Type': 'application/json' }
			});
		}

		if (url.pathname === '/api/v1/public/events') {
			const search = (url.searchParams.get('search') ?? '').toLowerCase();
			const categorySlug = url.searchParams.get('categorySlug') ?? '';
			const attendanceMode = url.searchParams.get('attendanceMode') ?? '';
			const timeframe = url.searchParams.get('timeframe') ?? 'all';

			const filtered = events.filter((ev) => {
				if (categorySlug && ev.category?.slug !== categorySlug) return false;
				if (attendanceMode && ev.attendanceMode !== attendanceMode) return false;
				if (timeframe === 'past') return Date.parse(ev.endsAt ?? ev.startsAt) < Date.now();
				if (timeframe === 'upcoming') return Date.parse(ev.endsAt ?? ev.startsAt) >= Date.now();
				if (search && !ev.title.toLowerCase().includes(search)) return false;
				return true;
			});

			return new Response(
				JSON.stringify({
					items: filtered,
					page: 1,
					pageSize: 50,
					totalItems: filtered.length,
					totalPages: 1
				}),
				{
					status: 200,
					headers: { 'Content-Type': 'application/json' }
				}
			);
		}

		const detailMatch = /^\/api\/v1\/public\/events\/([^/]+)$/.exec(url.pathname);
		if (detailMatch?.[1]) {
			const found = events.find((ev) => ev.slug === detailMatch[1]);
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

describe('Public events index route (/acara)', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('renders spotlight, dynamic categories, filters, cancelled badge, and hides seat count when capacity is null', async () => {
		const user = userEvent.setup();
		const fetchMock = createEventsFetchMock();
		const { router } = renderPortalApp('/acara', { fetchMock });

		expect(await screen.findByTestId('events-index-page')).toBeInTheDocument();
		expect(screen.getByTestId('events-count')).toHaveTextContent('Menampilkan 3 dari 3 acara');

		// Spotlight selects nearest upcoming featured published event (ev-1), not cancelled ev-3
		const spotlightHeading = screen.getByRole('heading', {
			level: 2,
			name: 'Workshop Pemasaran Digital UMKM'
		});
		expect(spotlightHeading).toBeInTheDocument();

		// Cancelled event shows Dibatalkan badge and hides .ics download
		const cancelledCard = screen
			.getByRole('heading', { level: 3, name: 'Festival Budaya Teluk Palu' })
			.closest('[data-testid^="event-card-"]') as HTMLElement;
		expect(within(cancelledCard).getByText('Dibatalkan')).toBeInTheDocument();
		expect(
			within(cancelledCard).queryByRole('button', { name: /Simpan jadwal.*ics/i })
		).not.toBeInTheDocument();

		// Event with null capacity hides seat count
		const noCapCard = screen
			.getByRole('heading', { level: 3, name: 'Forum Uji Publik Raperda Sulawesi Tengah' })
			.closest('[data-testid^="event-card-"]') as HTMLElement;
		expect(within(noCapCard).queryByText(/kursi/i)).not.toBeInTheDocument();

		// Filter by attendance mode (online -> Daring)
		const formatGroup = screen.getByRole('group', { name: 'Saring format acara' });
		await user.click(within(formatGroup).getByRole('button', { name: 'Daring' }));
		await waitFor(() => {
			expect(screen.getByTestId('events-count')).toHaveTextContent('Menampilkan 1 dari 1 acara');
		});

		// Filter by dynamic category
		await user.click(screen.getByRole('button', { name: 'Reset Filter' }));
		await waitFor(() => {
			expect(screen.getByTestId('events-count')).toHaveTextContent('Menampilkan 3 dari 3 acara');
		});
		const categoryGroup = screen.getByRole('group', { name: 'Saring kategori acara' });
		await user.click(within(categoryGroup).getByRole('button', { name: 'Forum & Uji Publik' }));
		await waitFor(() => {
			expect(screen.getByTestId('events-count')).toHaveTextContent('Menampilkan 1 dari 1 acara');
		});

		// Timeframe tabs include Semua Jadwal, Mendatang, Selesai
		const timeGroup = screen.getByRole('group', { name: 'Saring status jadwal' });
		expect(within(timeGroup).getByRole('button', { name: 'Semua Jadwal' })).toBeInTheDocument();
		expect(within(timeGroup).getByRole('button', { name: 'Mendatang' })).toBeInTheDocument();
		expect(within(timeGroup).getByRole('button', { name: 'Selesai' })).toBeInTheDocument();

		await user.click(within(timeGroup).getByRole('button', { name: 'Selesai' }));
		await waitFor(() => {
			expect(
				screen.getByText(/Tidak ada acara yang cocok dengan filter saat ini/i)
			).toBeInTheDocument();
		});

		await user.click(screen.getByRole('button', { name: 'Tampilkan Semua Acara' }));
		await waitFor(() => {
			expect(screen.getByTestId('events-count')).toHaveTextContent('Menampilkan 3 dari 3 acara');
		});

		await user.click(screen.getByRole('button', { name: 'Buka Detail & Daftar' }));
		await waitFor(() => {
			expect(router.state.location.pathname).toBe('/acara/workshop-digital-umkm');
		});
	});

	it('renders a clean Indonesian empty state when no events exist', async () => {
		const fetchMock = createEventsFetchMock([]);
		renderPortalApp('/acara', { fetchMock });

		expect(await screen.findByTestId('events-empty-state')).toBeInTheDocument();
		expect(screen.getByText(/Belum ada jadwal acara resmi/i)).toBeInTheDocument();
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
			if (req.url.includes('/api/v1/public/categories')) {
				return new Response(JSON.stringify({ items: [] }), {
					status: 200,
					headers: { 'Content-Type': 'application/json' }
				});
			}
			return new Response(JSON.stringify({ status: 401 }), {
				status: 401,
				headers: { 'Content-Type': 'application/problem+json' }
			});
		});

		renderPortalApp('/acara', { fetchMock });

		expect(await screen.findByTestId('events-error-state')).toBeInTheDocument();
		expect(screen.getByText(/Gagal memuat jadwal acara resmi/i)).toBeInTheDocument();
	});
});
