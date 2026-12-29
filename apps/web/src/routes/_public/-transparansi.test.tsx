import { cleanup, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderPortalApp } from './-portal-test-utils';

describe('Public transparency, APBD, UMKM, JDIH, LPSE, and open data page (/transparansi)', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
	});

	it('renders hero, APBD sectors, UMKM catalog, LKPD, JDIH, LPSE, and Satu Data inside .portal-theme with route metadata', async () => {
		const { container, router } = renderPortalApp('/transparansi');

		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: /Periksa belanja APBD, cari Perda, cek tender LPSE, dan unduh CSV/i
			})
		).toBeInTheDocument();

		expect(container.querySelector('.portal-theme')).toBeInTheDocument();

		const meta = router.state.matches
			.flatMap((match) => match.meta ?? [])
			.filter((item): item is NonNullable<typeof item> => Boolean(item));
		expect(meta.some((m) => 'title' in m && String(m.title).includes('Transparansi APBD'))).toBe(
			true
		);
		expect(
			meta.some(
				(m) =>
					'name' in m &&
					m.name === 'description' &&
					'content' in m &&
					String(m.content).includes('APBD')
			)
		).toBe(true);

		expect(screen.getByTestId('apbd-utilization')).toHaveTextContent('88,1%');
		expect(screen.getByRole('heading', { name: /Produk unggulan koperasi & UMKM/i })).toBeVisible();
		expect(
			screen.getByRole('heading', { name: /Pertanggungjawaban keuangan daerah/i })
		).toBeVisible();
		expect(screen.getByTestId('jdih-count')).toHaveTextContent('4 aturan');
		expect(screen.getByRole('heading', { name: /Rencana pengadaan, nilai HPS/i })).toBeVisible();
		expect(screen.getByRole('heading', { name: /Dataset kinerja layanan, pangan/i })).toBeVisible();

		const nav = screen.getByRole('navigation', { name: 'Navigasi portal utama' });
		expect(within(nav).getByRole('button', { name: 'Transparansi' })).toHaveAttribute(
			'aria-current',
			'page'
		);
	});

	it('switches APBD budget sectors and opens the shared budget document preview modal', async () => {
		const user = userEvent.setup();
		const { router } = renderPortalApp('/transparansi');

		await screen.findByTestId('apbd-utilization');

		const tablist = screen.getByRole('tablist', { name: 'Sektor belanja APBD 2026' });
		await user.click(within(tablist).getByRole('tab', { name: /Pendidikan/i }));
		expect(screen.getByTestId('apbd-utilization')).toHaveTextContent('90,8%');

		await user.click(screen.getByRole('button', { name: /Ringkasan DPA/i }));
		const dialog = await screen.findByRole('dialog');
		expect(within(dialog).getByText(/DPA-DIK-KES-2026\/02/i)).toBeInTheDocument();
		expect(
			within(dialog).getByRole('button', { name: /Minta Rincian RKA\/DPA Lengkap/i })
		).toBeInTheDocument();

		await user.click(within(dialog).getByRole('button', { name: 'Tutup ringkasan DPA' }));
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

		// Verify CTA handoff navigates to /ppid
		await user.click(screen.getByRole('button', { name: /Ringkasan DPA/i }));
		const reopened = await screen.findByRole('dialog');
		await user.click(
			within(reopened).getByRole('button', { name: /Minta Rincian RKA\/DPA Lengkap/i })
		);
		expect(router.state.location.pathname).toBe('/ppid');
	});

	it('filters UMKM catalog by category and opens the shared UMKM detail modal', async () => {
		const user = userEvent.setup();
		const { router } = renderPortalApp('/transparansi');

		await screen.findByRole('heading', { name: /Produk unggulan koperasi & UMKM/i });

		const filterGroup = screen.getByRole('group', { name: 'Saring katalog produk UMKM' });
		await user.click(within(filterGroup).getByRole('button', { name: 'Wastra & Kerajinan' }));
		expect(screen.getByText(/1 produk binaan terverifikasi NIB/i)).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: /Detail UMKM-01/i }));
		const dialog = await screen.findByRole('dialog');
		expect(within(dialog).getByText(/UMKM-01/i)).toBeInTheDocument();

		await user.click(within(dialog).getByRole('button', { name: /Hubungi Pembina UMKM/i }));
		expect(router.state.location.pathname).toBe('/ppid');
	});

	it('filters and searches JDIH regulations and opens the shared regulation detail modal', async () => {
		const user = userEvent.setup();
		renderPortalApp('/transparansi');

		await screen.findByTestId('jdih-count');

		const typeGroup = screen.getByRole('group', { name: 'Saring regulasi JDIH berdasarkan jenis' });
		await user.click(within(typeGroup).getByRole('button', { name: 'Perda' }));
		expect(screen.getByTestId('jdih-count')).toHaveTextContent('1 aturan');

		await user.click(within(typeGroup).getByRole('button', { name: 'Semua Regulasi' }));
		const searchInput = screen.getByRole('searchbox', {
			name: /Cari peraturan daerah atau peraturan gubernur/i
		});
		await user.type(searchInput, 'PPDB');
		expect(screen.getByTestId('jdih-count')).toHaveTextContent('1 aturan');

		await user.click(screen.getByRole('button', { name: /Baca Pokok Aturan/i }));
		const dialog = await screen.findByRole('dialog');
		expect(within(dialog).getByText(/Pergub No. 14 Tahun 2026/i)).toBeInTheDocument();

		await user.click(within(dialog).getByRole('button', { name: 'Tutup detail regulasi JDIH' }));
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
	});

	it('toggles Satu Data HTML table preview and triggers RFC-4180 CSV download with visual feedback', async () => {
		const user = userEvent.setup();
		let capturedBlob: Blob | null = null;
		const createObjectUrlSpy = vi.fn((blob: Blob) => {
			capturedBlob = blob;
			return 'blob:test-csv-url';
		});
		const revokeObjectUrlSpy = vi.fn();
		vi.stubGlobal('URL', {
			...URL,
			createObjectURL: createObjectUrlSpy,
			revokeObjectURL: revokeObjectUrlSpy
		});
		const anchorClickSpy = vi
			.spyOn(HTMLAnchorElement.prototype, 'click')
			.mockImplementation(() => {});

		renderPortalApp('/transparansi');

		await screen.findByRole('heading', { name: /Dataset kinerja layanan, pangan/i });

		// First dataset is expanded by default
		expect(screen.getByRole('table')).toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: 'Sembunyikan Tabel' }));
		expect(screen.queryByRole('table')).not.toBeInTheDocument();
		await user.click(screen.getAllByRole('button', { name: 'Lihat Tabel HTML' })[0]!);
		expect(screen.getByRole('table')).toBeInTheDocument();

		// Trigger CSV download on first dataset
		await user.click(screen.getAllByRole('button', { name: 'Unduh CSV' })[0]!);

		expect(await screen.findByRole('button', { name: 'CSV Diunduh' })).toBeInTheDocument();
		expect(createObjectUrlSpy).toHaveBeenCalledTimes(1);
		expect(anchorClickSpy).toHaveBeenCalledTimes(1);
		expect(revokeObjectUrlSpy).toHaveBeenCalledWith('blob:test-csv-url');

		expect(capturedBlob).not.toBeNull();
		const csvText = await capturedBlob!.text();
		expect(csvText).toContain(
			'Kode_Sektor,Sektor_Belanja,Pagu_Miliar_Rp,Realisasi_Miliar_Rp,Serapan_Persen'
		);
		expect(csvText).toContain('SEKTOR-01,Infrastruktur & Konektivitas Wilayah,1680,1480,88.1');
	});
});
