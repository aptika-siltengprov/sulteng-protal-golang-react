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

function renderApp(initialEntry = '/profil') {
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

describe('Provincial profile and agency directory page (/profil)', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('renders leadership, vision/mission, regional stats, and OPD directory inside .portal-theme with route metadata', async () => {
		const { container, router } = renderApp('/profil');

		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: /Mandat pelayanan yang terbuka, terukur, dan melayani 13 kabupaten\/kota/i
			})
		).toBeInTheDocument();

		expect(container.querySelector('.portal-theme')).toBeInTheDocument();

		const meta = router.state.matches
			.flatMap((match) => match.meta ?? [])
			.filter((item): item is NonNullable<typeof item> => Boolean(item));
		expect(meta.some((m) => 'title' in m && String(m.title).includes('Profil'))).toBe(true);
		expect(
			meta.some(
				(m) =>
					'name' in m &&
					m.name === 'description' &&
					'content' in m &&
					String(m.content).includes('Sulawesi Tengah')
			)
		).toBe(true);

		expect(screen.getByText('Dr. H. Anwar Hafid, M.Si.')).toBeInTheDocument();
		expect(screen.getByText('dr. Reny A. Lamadjido, Sp.PK., M.Kes.')).toBeInTheDocument();
		expect(screen.getByText('13 Kab/Kota')).toBeInTheDocument();
		expect(screen.getByText('61.841 km²')).toBeInTheDocument();
		expect(screen.getByText(/RPJMD 2025 – 2030/i)).toBeInTheDocument();
		expect(screen.getByTestId('opd-count')).toHaveTextContent('8 dari 8 perangkat daerah');
		expect(screen.getByText('Sekretariat Daerah Provinsi Sulawesi Tengah')).toBeInTheDocument();

		const images = Array.from(container.querySelectorAll('img'));
		expect(images.length).toBeGreaterThanOrEqual(3);
		for (const img of images) {
			expect(img.getAttribute('src')).toMatch(/^\/images\/gov_/);
		}
	});

	it('filters and searches the OPD agency directory and supports clearing the query', async () => {
		const user = userEvent.setup();
		renderApp('/profil');

		await screen.findByTestId('opd-count');
		expect(screen.getByTestId('opd-count')).toHaveTextContent('8 dari 8 perangkat daerah');

		const filterGroup = screen.getByRole('group', {
			name: 'Saring perangkat daerah berdasarkan rumpun'
		});
		await user.click(within(filterGroup).getByRole('button', { name: 'Ekonomi & Infrastruktur' }));
		expect(screen.getByTestId('opd-count')).toHaveTextContent('3 dari 8 perangkat daerah');
		expect(screen.getByText('Dinas Koperasi, Usaha Kecil & Menengah')).toBeInTheDocument();
		expect(
			screen.queryByText('Inspektorat Daerah Provinsi Sulawesi Tengah')
		).not.toBeInTheDocument();

		await user.click(within(filterGroup).getByRole('button', { name: 'Semua Unit' }));
		expect(screen.getByTestId('opd-count')).toHaveTextContent('8 dari 8 perangkat daerah');

		const searchInput = screen.getByLabelText('Cari perangkat daerah atau nama kepala dinas');
		await user.type(searchInput, 'Inspektorat');
		expect(screen.getByTestId('opd-count')).toHaveTextContent('1 dari 8 perangkat daerah');
		expect(screen.getByText('Inspektorat Daerah Provinsi Sulawesi Tengah')).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Hapus pencarian perangkat daerah' }));
		expect(searchInput).toHaveValue('');
		expect(screen.getByTestId('opd-count')).toHaveTextContent('8 dari 8 perangkat daerah');

		await user.type(searchInput, 'tidak-ada-dinas-ini');
		expect(screen.getByTestId('opd-count')).toHaveTextContent('0 dari 8 perangkat daerah');
		expect(
			screen.getByText(/Tidak ditemukan perangkat daerah yang cocok dengan kata kunci/i)
		).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Reset Pencarian' }));
		expect(searchInput).toHaveValue('');
		expect(screen.getByTestId('opd-count')).toHaveTextContent('8 dari 8 perangkat daerah');
	});

	it('navigates between / and /profil via the public portal header and breadcrumb', async () => {
		const user = userEvent.setup();
		const { router } = renderApp('/');

		await screen.findByRole('heading', {
			level: 1,
			name: /Urus pajak, sekolah, izin, hingga cek APBD dalam satu pintu/i
		});

		const nav = screen.getByRole('navigation', { name: 'Navigasi portal utama' });
		const profilLink = within(nav).getByRole('link', { name: 'Profil' });
		await user.click(profilLink);

		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: /Mandat pelayanan yang terbuka, terukur, dan melayani 13 kabupaten\/kota/i
			})
		).toBeInTheDocument();
		expect(router.state.location.pathname).toBe('/profil');
		expect(profilLink).toHaveAttribute('aria-current', 'page');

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
