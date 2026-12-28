import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApiClient } from '@/lib/api/client';
import { routeTree } from '@/routeTree.gen';

vi.mock('@tanstack/react-router', async (importOriginal) => {
	const actual = await importOriginal<typeof import('@tanstack/react-router')>();
	// jsdom does not fetch external stylesheets, which causes React 19's precedence
	// stylesheet resource in <HeadContent /> to suspend indefinitely in unit tests.
	return {
		...actual,
		HeadContent: () => null
	};
});

function createUnauthenticatedFetchMock() {
	return vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
		const req = input as Request;
		if (req.url === 'http://localhost/api/v1/auth/me') {
			return new Response(JSON.stringify({ status: 401 }), {
				status: 401,
				headers: { 'Content-Type': 'application/problem+json' }
			});
		}
		return new Response(null, { status: 404 });
	});
}

function renderApp(initialEntry = '/layanan') {
	vi.stubGlobal('matchMedia', () => ({
		matches: false,
		addEventListener: vi.fn(),
		removeEventListener: vi.fn()
	}));
	const queryClient = new QueryClient({
		defaultOptions: {
			queries: { retry: false },
			mutations: { retry: false }
		}
	});
	const apiClient = createApiClient({
		baseUrl: 'http://localhost',
		fetch: createUnauthenticatedFetchMock()
	});

	const router = createRouter({
		routeTree,
		context: { queryClient, apiClient },
		history: createMemoryHistory({ initialEntries: [initialEntry] })
	});

	const result = render(
		<QueryClientProvider client={queryClient}>
			<RouterProvider router={router} />
		</QueryClientProvider>
	);

	return { ...result, router, queryClient };
}

describe('Public services directory page (/layanan)', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('renders hero actions, service charter, and all 8 service cards inside .portal-theme with route metadata', async () => {
		const { container, router } = renderApp('/layanan');

		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: /Direktori layanan berbasis kebutuhan warga/i
			})
		).toBeInTheDocument();

		expect(container.querySelector('.portal-theme')).toBeInTheDocument();

		const meta = router.state.matches
			.flatMap((match) => match.meta ?? [])
			.filter((item): item is NonNullable<typeof item> => Boolean(item));
		expect(meta.some((m) => 'title' in m && String(m.title).includes('Layanan Publik'))).toBe(true);
		expect(
			meta.some(
				(m) =>
					'name' in m &&
					m.name === 'description' &&
					'content' in m &&
					String(m.content).includes('Sulawesi Tengah')
			)
		).toBe(true);

		expect(screen.getByRole('button', { name: 'Laporkan Kendala / Pungli' })).toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Lacak Status Tiket' })).toBeInTheDocument();
		expect(screen.getByTestId('service-count')).toHaveTextContent(
			'Menampilkan 8 dari 8 layanan prioritas'
		);
		expect(screen.getByText(/Maklumat Pelayanan/i)).toBeInTheDocument();
		expect(screen.getByText(/Jaminan Privasi & Tanpa Login Awal/i)).toBeInTheDocument();
	});

	it('filters services by persona, category, life-event stage, and search keyword, and resets cleanly', async () => {
		const user = userEvent.setup();
		renderApp('/layanan');

		await screen.findByTestId('service-count');

		const personaGroup = screen.getByRole('group', {
			name: 'Saring layanan berdasarkan profil warga'
		});
		await user.click(within(personaGroup).getByRole('button', { name: 'Pelaku Usaha' }));
		expect(screen.getByTestId('service-count')).toHaveTextContent(
			'Menampilkan 4 dari 8 layanan prioritas'
		);

		const categoryGroup = screen.getByRole('group', {
			name: 'Saring layanan berdasarkan kategori layanan'
		});
		await user.click(within(categoryGroup).getByRole('button', { name: 'Perizinan & UMKM' }));
		expect(screen.getByTestId('service-count')).toHaveTextContent(
			'Menampilkan 2 dari 8 layanan prioritas'
		);

		const lifeEventGroup = screen.getByRole('group', {
			name: 'Saring layanan berdasarkan kebutuhan hidup'
		});
		await user.click(within(lifeEventGroup).getByRole('button', { name: 'Memulai Usaha' }));
		expect(screen.getByTestId('service-count')).toHaveTextContent(
			'Menampilkan 2 dari 8 layanan prioritas'
		);

		const searchInput = screen.getByLabelText(
			'Cari layanan berdasarkan tugas seperti pajak kendaraan, PPDB, NIB, atau RSUD'
		);
		await user.type(searchInput, 'Kredit');
		expect(screen.getByTestId('service-count')).toHaveTextContent(
			'Menampilkan 1 dari 8 layanan prioritas'
		);

		await user.click(screen.getByRole('button', { name: 'Hapus pencarian layanan' }));
		expect(searchInput).toHaveValue('');
		expect(screen.getByTestId('service-count')).toHaveTextContent(
			'Menampilkan 2 dari 8 layanan prioritas'
		);

		await user.type(searchInput, 'tidak-ada-layanan-ini');
		expect(screen.getByTestId('service-count')).toHaveTextContent(
			'Menampilkan 0 dari 8 layanan prioritas'
		);
		expect(
			screen.getByText(/Tidak ada layanan yang cocok dengan kombinasi filter saat ini/i)
		).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Tampilkan Semua Layanan' }));
		expect(searchInput).toHaveValue('');
		expect(screen.getByTestId('service-count')).toHaveTextContent(
			'Menampilkan 8 dari 8 layanan prioritas'
		);
	});

	it('opens the shared service detail modal with 6 standards, closes it, and navigates to /ppid via CTA', async () => {
		const user = userEvent.setup();
		const { router } = renderApp('/layanan');

		await screen.findByText('Cek & Pembayaran Pajak Kendaraan Bermotor (e-Samsat)');
		await user.click(screen.getByRole('button', { name: 'Lihat Panduan & Tarif' }));

		const dialog = await screen.findByRole('dialog');
		expect(
			within(dialog).getByRole('heading', {
				name: /Cek & Pembayaran Pajak Kendaraan Bermotor \(e-Samsat\)/i
			})
		).toBeInTheDocument();
		expect(within(dialog).getByText(/01\. Persyaratan Dokumen/i)).toBeInTheDocument();
		expect(within(dialog).getByText(/02\. Sistem, Mekanisme & Prosedur/i)).toBeInTheDocument();
		expect(within(dialog).getByText(/03\. Jangka Waktu Penyelesaian \(SLA\)/i)).toBeInTheDocument();
		expect(within(dialog).getByText(/04\. Biaya \/ Tarif Resmi/i)).toBeInTheDocument();
		expect(within(dialog).getByText(/05\. Produk Layanan \(Hasil Akhir\)/i)).toBeInTheDocument();
		expect(within(dialog).getByText(/06\. Kanal Akses & Pengaduan/i)).toBeInTheDocument();
		expect(within(dialog).getByText(/Pembagian Kewenangan/i)).toBeInTheDocument();

		await user.click(within(dialog).getByRole('button', { name: 'Tutup detail layanan' }));
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Lihat Panduan & Tarif' }));
		const reopened = await screen.findByRole('dialog');
		await user.click(within(reopened).getByRole('button', { name: 'Ajukan / Tanya Petugas' }));

		expect(router.state.location.pathname).toBe('/ppid');
	});

	it('navigates between / and /layanan via the public portal header and breadcrumb', async () => {
		const user = userEvent.setup();
		const { router } = renderApp('/');

		await screen.findByRole('heading', {
			level: 1,
			name: /Urus pajak, sekolah, izin, hingga cek APBD dalam satu pintu/i
		});

		const nav = screen.getByRole('navigation', { name: 'Navigasi portal utama' });
		const layananLink = within(nav).getByRole('link', { name: 'Layanan' });
		await user.click(layananLink);

		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: /Direktori layanan berbasis kebutuhan warga/i
			})
		).toBeInTheDocument();
		expect(router.state.location.pathname).toBe('/layanan');
		expect(layananLink).toHaveAttribute('aria-current', 'page');

		const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' });
		await user.click(within(breadcrumb).getByRole('button', { name: 'Beranda' }));

		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: /Urus pajak, sekolah, izin, hingga cek APBD dalam satu pintu/i
			})
		).toBeInTheDocument();
		expect(router.state.location.pathname).toBe('/');
	});
});
