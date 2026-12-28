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

function renderApp(initialEntry = '/ppid') {
	vi.stubGlobal('matchMedia', () => ({
		matches: false,
		addEventListener: vi.fn(),
		removeEventListener: vi.fn()
	}));
	Element.prototype.scrollIntoView = vi.fn();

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

describe('PPID information requests, SP4N complaints, and ticket tracker page (/ppid)', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
	});

	it('renders hero, request form, ticket tracker, and PPID archive inside .portal-theme with route metadata', async () => {
		const { container, router } = renderApp('/ppid');

		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: /Laporkan masalah secara anonim, ajukan PPID, dan pantau tiket Anda/i
			})
		).toBeInTheDocument();

		expect(container.querySelector('.portal-theme')).toBeInTheDocument();

		const meta = router.state.matches
			.flatMap((match) => match.meta ?? [])
			.filter((item): item is NonNullable<typeof item> => Boolean(item));
		expect(meta.some((m) => 'title' in m && String(m.title).includes('PPID, LaporSulteng'))).toBe(
			true
		);
		expect(
			meta.some(
				(m) =>
					'name' in m &&
					m.name === 'description' &&
					'content' in m &&
					String(m.content).includes('SP4N-LAPOR!')
			)
		).toBe(true);

		expect(screen.getByRole('button', { name: /Buat Pengaduan SP4N/i })).toBeVisible();
		expect(screen.getByRole('button', { name: /Ajukan Keberatan PPID/i })).toBeVisible();
		expect(screen.getByLabelText(/Pilih Jenis Kanal/i)).toBeVisible();
		expect(screen.getByLabelText(/Nomor tiket pengaduan atau permohonan PPID/i)).toBeVisible();
		expect(
			screen.getByText(/6 dokumen terklasifikasi tersedia dalam ringkasan HTML/i)
		).toBeVisible();
		expect(screen.getByRole('button', { name: /Lapor & PPID/i })).toHaveAttribute(
			'aria-current',
			'page'
		);
	});

	it('filters PPID documents by classification and opens the shared document preview modal', async () => {
		const user = userEvent.setup();
		renderApp('/ppid');

		await screen.findByText(/6 dokumen terklasifikasi tersedia dalam ringkasan HTML/i);

		const filterGroup = screen.getByRole('group', {
			name: 'Saring dokumen PPID berdasarkan klasifikasi'
		});
		await user.click(within(filterGroup).getByRole('button', { name: 'Informasi Berkala' }));
		expect(
			screen.getByText(/2 dokumen terklasifikasi tersedia dalam ringkasan HTML/i)
		).toBeVisible();

		await user.click(screen.getAllByRole('button', { name: 'Baca Ringkasan' })[0]!);
		const dialog = await screen.findByRole('dialog');
		expect(within(dialog).getByText(/PPID-2026-001/i)).toBeInTheDocument();
		expect(
			within(dialog).getByText(/Ringkasan APBD & Laporan Realisasi Anggaran/i)
		).toBeInTheDocument();

		await user.click(within(dialog).getByRole('button', { name: 'Tutup pratinjau dokumen' }));
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
	});

	it('preselects the matching request type when jumping from /layanan complaint CTA or hero buttons', async () => {
		const user = userEvent.setup();
		const { router } = renderApp('/layanan');

		const complaintBtn = await screen.findByRole('button', { name: /Laporkan Kendala \/ Pungli/i });
		await user.click(complaintBtn);

		expect(router.state.location.pathname).toBe('/ppid');
		const channelSelect = await screen.findByLabelText(/Pilih Jenis Kanal/i);
		expect(channelSelect).toHaveValue('Pengaduan Layanan Publik (SP4N)');

		await user.click(screen.getByRole('button', { name: /Ajukan Keberatan PPID/i }));
		expect(screen.getByLabelText(/Pilih Jenis Kanal/i)).toHaveValue('Keberatan Informasi Publik');
	});

	it('validates fields, submits an anonymous confidential SP4N complaint with No Wrong Door routing, and finds it in the tracker', async () => {
		const user = userEvent.setup();
		renderApp('/ppid');

		const channelSelect = await screen.findByLabelText(/Pilih Jenis Kanal/i);
		await user.selectOptions(channelSelect, 'Pengaduan Layanan Publik (SP4N)');

		await user.click(screen.getByRole('button', { name: /Kirim Pengaduan SP4N/i }));
		expect(await screen.findAllByRole('alert')).not.toHaveLength(0);

		await user.click(screen.getByLabelText(/Sembunyikan identitas pelapor/i));
		await user.selectOptions(screen.getByLabelText(/Kategori Masalah/i), 'pungli-maladmin');
		await user.type(screen.getByLabelText(/Lokasi Kejadian/i), 'Kota Palu, Kec. Palu Selatan');
		await user.type(
			screen.getByLabelText(/Uraian kronologi laporan/i),
			'Terjadi pungutan tidak resmi saat pengambilan dokumen di loket pelayanan.'
		);

		await user.click(screen.getByRole('button', { name: /Kirim Pengaduan SP4N/i }));

		const confirmation = await screen.findByTestId('ppid-submission-confirmation');
		const ticketCode = within(confirmation).getByTestId('generated-ticket-code').textContent;
		expect(ticketCode).toBe('REG-2026-0853');
		expect(within(confirmation).getByTestId('generated-ticket-unit')).toHaveTextContent(
			'Inspektorat Daerah Provinsi & Unit Saber Pungli'
		);
		expect(confirmation).toHaveTextContent(/Identitas Anonim/i);
		expect(confirmation).toHaveTextContent(/Rahasia Petugas/i);
		expect(confirmation).toHaveTextContent(/Disposisi 1×24 Jam/i);

		await user.click(within(confirmation).getByRole('button', { name: 'Lacak Tiket Ini' }));
		const trackerResult = await screen.findByTestId('ticket-tracker-result');
		expect(trackerResult).toHaveTextContent('REG-2026-0853');
		expect(trackerResult).toHaveTextContent('Pelapor Anonim (Terlindungi)');
		expect(trackerResult).toHaveTextContent('Laporan Rahasia');
		expect(trackerResult).toHaveTextContent('Inspektorat Daerah Provinsi & Unit Saber Pungli');
	});

	it('looks up an existing seed ticket and alerts when a ticket code is not found', async () => {
		const user = userEvent.setup();
		renderApp('/ppid');

		await screen.findByLabelText(/Nomor tiket pengaduan atau permohonan PPID/i);

		await user.click(screen.getByRole('button', { name: 'REG-2026-0841' }));
		await user.click(screen.getByRole('button', { name: 'Cek Tiket' }));

		const trackerResult = await screen.findByTestId('ticket-tracker-result');
		expect(trackerResult).toHaveTextContent('Rahmawati Suryani');
		expect(trackerResult).toHaveTextContent('BPKAD Prov. Sulawesi Tengah');

		const input = screen.getByLabelText(/Nomor tiket pengaduan atau permohonan PPID/i);
		await user.clear(input);
		await user.type(input, 'REG-9999-0000');
		await user.click(screen.getByRole('button', { name: 'Cek Tiket' }));

		expect(await screen.findByRole('alert')).toHaveTextContent(/REG-9999-0000/);
	});
});
