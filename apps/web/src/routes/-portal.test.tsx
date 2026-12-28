import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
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

function renderApp(initialEntry = '/') {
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

describe('Public portal shell and landing page (/)', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
		delete document.documentElement.dataset.textScale;
	});

	it('renders the Sulawesi Tengah landing page inside .portal-theme with route-specific head metadata and isolated fonts/CSS', async () => {
		const { container, router } = renderApp('/');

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
		renderApp('/');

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

	it('returns live categorized search results and opens the service detail modal with checklist & Escape/backdrop close', async () => {
		const user = userEvent.setup();
		renderApp('/');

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
		});

		const serviceButton = screen.getAllByRole('button', { name: /6 Standar & Syarat/i })[0]!;
		await user.click(serviceButton);
		const reopenedDialog = await screen.findByRole('dialog');
		expect(within(reopenedDialog).getByTestId('service-checklist-counter')).toHaveTextContent(
			'0 / 4 berkas siap'
		);

		await user.click(reopenedDialog);
		await waitFor(() => {
			expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
		});
	});

	it('toggles A / A+ text scale on .portal-theme without mutating document.documentElement', async () => {
		const user = userEvent.setup();
		const { container } = renderApp('/');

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
		renderApp('/');

		const alertButton = await screen.findByRole('button', { name: /Panduan Evakuasi & 112/i });
		expect(alertButton).toHaveAttribute('aria-expanded', 'false');
		await user.click(alertButton);
		expect(alertButton).toHaveAttribute('aria-expanded', 'true');
		expect(screen.getByText(/Hotline Darurat 24 Jam/i)).toBeInTheDocument();

		const menuButton = screen.getByRole('button', { name: 'Buka menu navigasi' });
		await user.click(menuButton);
		expect(screen.getByRole('navigation', { name: 'Navigasi seluler portal' })).toBeInTheDocument();
	});

	it('isolates portal styles and Google Fonts from /login when navigating from / to /login', async () => {
		const user = userEvent.setup();
		const { container, router } = renderApp('/');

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
});
