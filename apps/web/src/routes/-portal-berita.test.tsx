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

function renderApp(initialEntry = '/berita') {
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

describe('Public news, agenda, and policy consultation page (/berita)', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('renders hero, press releases, regional agendas, and policy consultation inside .portal-theme with route metadata', async () => {
		const { container, router } = renderApp('/berita');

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

		expect(screen.getByRole('button', { name: 'Lihat Video & Foto Kegiatan' })).toBeInTheDocument();
		expect(screen.getByTestId('news-count')).toHaveTextContent(
			'Menampilkan 5 publikasi resmi PPID'
		);
		expect(screen.getByText(/Jam Pelayanan Resmi/i)).toBeInTheDocument();
		expect(screen.getByText(/Jadwal Pelatihan & Forum Publik/i)).toBeInTheDocument();
		expect(
			screen.getByRole('heading', {
				name: /Beri masukan sebelum peraturan daerah disahkan/i
			})
		).toBeInTheDocument();

		const nav = screen.getByRole('navigation', { name: 'Navigasi portal utama' });
		expect(within(nav).getByRole('link', { name: 'Berita' })).toHaveAttribute(
			'aria-current',
			'page'
		);
	});

	it('filters press releases by category, opens article and agenda modals, and confirms link sharing', async () => {
		const user = userEvent.setup();
		renderApp('/berita');

		await screen.findByTestId('news-count');

		const filterGroup = screen.getByRole('group', { name: 'Saring berita dan informasi' });
		await user.click(within(filterGroup).getByRole('button', { name: 'Pengumuman' }));
		expect(screen.getByTestId('news-count')).toHaveTextContent(
			'Menampilkan 3 publikasi resmi PPID'
		);
		expect(
			screen.getByText(
				/Pemutihan Denda Pajak Kendaraan Bermotor & Progres Koridor Kebun Kopi 2026/i
			)
		).toBeInTheDocument();

		await user.click(within(filterGroup).getByRole('button', { name: 'Pelatihan' }));
		expect(screen.getByTestId('news-count')).toHaveTextContent(
			'Menampilkan 1 publikasi resmi PPID'
		);

		await user.click(within(filterGroup).getByRole('button', { name: 'Semua' }));
		expect(screen.getByTestId('news-count')).toHaveTextContent(
			'Menampilkan 5 publikasi resmi PPID'
		);

		await user.click(screen.getByRole('button', { name: 'Bagikan' }));
		expect(await screen.findByRole('button', { name: 'Tautan Disalin' })).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Baca Siaran Pers' }));
		const articleDialog = await screen.findByRole('dialog');
		expect(
			within(articleDialog).getByRole('heading', {
				name: /Rapat Koordinasi Penguatan Koperasi Kelurahan/i
			})
		).toBeInTheDocument();
		await user.click(within(articleDialog).getByRole('button', { name: 'Tutup pembaca berita' }));
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

		await user.click(
			screen.getByRole('button', {
				name: /Workshop Pemasaran Digital & E-Katalog Lokal UMKM Sulawesi Tengah/i
			})
		);
		const agendaDialog = await screen.findByRole('dialog');
		expect(
			within(agendaDialog).getByRole('heading', {
				name: /Workshop Pemasaran Digital & E-Katalog Lokal UMKM Sulawesi Tengah/i
			})
		).toBeInTheDocument();
		await user.click(within(agendaDialog).getByRole('button', { name: 'Tutup detail agenda' }));
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
	});

	it('switches consultation topics, validates input, and records citizen feedback in-memory', async () => {
		const user = userEvent.setup();
		renderApp('/berita');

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
		const { router } = renderApp('/');

		await screen.findByRole('heading', {
			level: 1,
			name: /Urus pajak, sekolah, izin, hingga cek APBD dalam satu pintu/i
		});

		const nav = screen.getByRole('navigation', { name: 'Navigasi portal utama' });
		const beritaLink = within(nav).getByRole('link', { name: 'Berita' });
		await user.click(beritaLink);

		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: /Siaran pers, jadwal, dan uji publik kebijakan/i
			})
		).toBeInTheDocument();
		expect(router.state.location.pathname).toBe('/berita');
		expect(beritaLink).toHaveAttribute('aria-current', 'page');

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
