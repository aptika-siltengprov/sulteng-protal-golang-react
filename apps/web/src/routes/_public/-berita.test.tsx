import { cleanup, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderPortalApp } from './-portal-test-utils';

describe('Public news, agenda, and policy consultation page (/berita)', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('renders hero, press releases, regional agendas, and policy consultation inside .portal-theme with route metadata', async () => {
		const { container, router } = renderPortalApp('/berita');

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
		expect(within(nav).getByRole('button', { name: 'Berita & Agenda' })).toHaveAttribute(
			'aria-current',
			'page'
		);
	});

	it('filters press releases by category, navigates to article detail and event detail, and confirms link sharing', async () => {
		const user = userEvent.setup();
		const { router } = renderPortalApp('/berita');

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
		expect(await screen.findByTestId('article-detail-page')).toBeInTheDocument();
		expect(router.state.location.pathname).toBe('/berita/rakor-koperasi-desa-2026');
		expect(
			screen.getByRole('heading', {
				level: 1,
				name: /Rapat Koordinasi Penguatan Koperasi Kelurahan/i
			})
		).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Daftar Berita' }));
		await screen.findByTestId('news-count');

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

	it('switches consultation topics, validates input, and records citizen feedback in-memory', async () => {
		const user = userEvent.setup();
		renderPortalApp('/berita');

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
		const { router } = renderPortalApp('/');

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
});
