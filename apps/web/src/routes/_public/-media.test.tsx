import { cleanup, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderPortalApp } from './-portal-test-utils';

describe('Public media documentation gallery and viewer page (/media)', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('renders hero, video player, playlist, and photo gallery inside .portal-theme with route metadata', async () => {
		const { container, router } = renderPortalApp('/media');

		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: /Dokumentasi resmi kegiatan pemerintahan/i
			})
		).toBeInTheDocument();

		expect(container.querySelector('.portal-theme')).toBeInTheDocument();

		const meta = router.state.matches
			.flatMap((match) => match.meta ?? [])
			.filter((item): item is NonNullable<typeof item> => Boolean(item));
		expect(meta.some((m) => 'title' in m && String(m.title).includes('Media Kegiatan'))).toBe(true);
		expect(
			meta.some(
				(m) =>
					'name' in m &&
					m.name === 'description' &&
					'content' in m &&
					String(m.content).includes('video')
			)
		).toBe(true);

		expect(screen.getByTestId('media-count')).toHaveTextContent(
			'Menampilkan 4 video · 6 album foto kegiatan'
		);
		expect(screen.getByTestId('active-video-title')).toHaveTextContent(
			/Tinjauan Lapangan Progres Jembatan & Koridor Logistik Pesisir Triwulan III/i
		);
		expect(screen.getByTestId('video-timecode')).toHaveTextContent('00:00 / 03:45');
		expect(
			screen.getByRole('heading', {
				name: /Arsip foto dokumentasi resmi perangkat daerah/i
			})
		).toBeInTheDocument();

		const nav = screen.getByRole('navigation', { name: 'Navigasi portal utama' });
		const mediaButton = within(nav).queryByRole('button', { name: 'Media & Galeri' });
		if (mediaButton) {
			expect(mediaButton).toHaveAttribute('aria-current', 'page');
		} else {
			const overflowButton = within(nav).getByRole('button', { name: /Lainnya \+/i });
			expect(overflowButton).toBeInTheDocument();
		}
	});

	it('filters media collections by kind and topic', async () => {
		const user = userEvent.setup();
		renderPortalApp('/media');

		await screen.findByTestId('media-count');

		const kindGroup = screen.getByRole('group', { name: 'Pilih jenis media kegiatan' });
		const topicGroup = screen.getByRole('group', { name: 'Saring berdasarkan bidang kegiatan' });

		await user.click(within(kindGroup).getByRole('button', { name: 'Video Kegiatan' }));
		expect(screen.getByTestId('media-count')).toHaveTextContent(
			'Menampilkan 4 video · 0 album foto kegiatan'
		);
		expect(
			screen.queryByRole('heading', { name: /Arsip foto dokumentasi resmi perangkat daerah/i })
		).not.toBeInTheDocument();

		await user.click(within(kindGroup).getByRole('button', { name: 'Foto Kegiatan' }));
		expect(screen.getByTestId('media-count')).toHaveTextContent(
			'Menampilkan 0 video · 6 album foto kegiatan'
		);
		expect(
			screen.queryByRole('heading', { name: /Liputan video & dokumentasi lapangan/i })
		).not.toBeInTheDocument();

		await user.click(within(topicGroup).getByRole('button', { name: 'Pembangunan' }));
		expect(screen.getByTestId('media-count')).toHaveTextContent(
			'Menampilkan 0 video · 2 album foto kegiatan'
		);

		await user.click(within(kindGroup).getByRole('button', { name: 'Semua Media' }));
		expect(screen.getByTestId('media-count')).toHaveTextContent(
			'Menampilkan 1 video · 2 album foto kegiatan'
		);
	});

	it('switches videos, toggles playback, captions, segment jump, restart, and fullscreen modal', async () => {
		const user = userEvent.setup();
		renderPortalApp('/media');

		await screen.findByTestId('active-video-stage');
		expect(screen.getByTestId('active-video-stage')).toHaveAttribute('data-playing', 'false');

		// Toggle captions off and back on
		const hideCaptionsBtn = screen.getByRole('button', { name: 'Sembunyikan teks narasi' });
		await user.click(hideCaptionsBtn);
		expect(screen.getByRole('button', { name: 'Tampilkan teks narasi' })).toHaveAttribute(
			'aria-pressed',
			'false'
		);
		await user.click(screen.getByRole('button', { name: 'Tampilkan teks narasi' }));
		expect(screen.getByRole('button', { name: 'Sembunyikan teks narasi' })).toHaveAttribute(
			'aria-pressed',
			'true'
		);

		// Play and pause active video
		await user.click(screen.getByRole('button', { name: 'Putar video' }));
		expect(screen.getByTestId('active-video-stage')).toHaveAttribute('data-playing', 'true');
		await user.click(screen.getByRole('button', { name: 'Jeda video' }));
		expect(screen.getByTestId('active-video-stage')).toHaveAttribute('data-playing', 'false');

		// Jump to second segment and restart
		const segmentGroup = screen.getByRole('group', { name: 'Segmen bab video kegiatan' });
		await user.click(within(segmentGroup).getByRole('button', { name: /02 ·/i }));
		expect(screen.getByTestId('video-timecode')).toHaveTextContent('01:15 / 03:45');

		await user.click(screen.getByRole('button', { name: 'Ulangi video dari awal' }));
		expect(screen.getByTestId('video-timecode')).toHaveTextContent('00:00 / 03:45');
		expect(screen.getByTestId('active-video-stage')).toHaveAttribute('data-playing', 'true');

		// Switch video from playlist
		const playlist = screen.getByRole('complementary', { name: 'Daftar putar video kegiatan' });
		await user.click(
			within(playlist).getByRole('button', {
				name: /Pelayanan Terpadu 28 Loket di Mal Pelayanan Publik Kota Palu/i
			})
		);
		expect(screen.getByTestId('active-video-title')).toHaveTextContent(
			/Pelayanan Terpadu 28 Loket di Mal Pelayanan Publik Kota Palu/i
		);
		expect(screen.getByTestId('video-timecode')).toHaveTextContent('00:00 / 02:50');

		// Open and close fullscreen video modal
		await user.click(screen.getByRole('button', { name: 'Buka video dalam layar penuh' }));
		const modal = await screen.findByRole('dialog');
		expect(
			within(modal).getByRole('heading', {
				name: /Pelayanan Terpadu 28 Loket di Mal Pelayanan Publik Kota Palu/i
			})
		).toBeInTheDocument();
		await user.click(within(modal).getByRole('button', { name: 'Tutup layar penuh video' }));
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
	});

	it('opens photo lightbox, steps next/previous, and closes with button and Escape key', async () => {
		const user = userEvent.setup();
		renderPortalApp('/media');

		await screen.findByRole('heading', {
			name: /Arsip foto dokumentasi resmi perangkat daerah/i
		});

		await user.click(
			screen.getByRole('button', {
				name: /Buka foto kegiatan: Tinjauan Lapangan Proyek Jembatan IV Palu & Koridor Kebun Kopi/i
			})
		);
		const dialog = await screen.findByRole('dialog');
		expect(
			within(dialog).getByRole('heading', {
				name: /Tinjauan Lapangan Proyek Jembatan IV Palu & Koridor Kebun Kopi/i
			})
		).toBeInTheDocument();

		await user.click(within(dialog).getByRole('button', { name: 'Foto kegiatan berikutnya' }));
		expect(
			within(dialog).getByRole('heading', {
				name: /Pelayanan Terpadu 28 Loket di Mal Pelayanan Publik Kota Palu/i
			})
		).toBeInTheDocument();

		await user.click(within(dialog).getByRole('button', { name: 'Foto kegiatan sebelumnya' }));
		expect(
			within(dialog).getByRole('heading', {
				name: /Tinjauan Lapangan Proyek Jembatan IV Palu & Koridor Kebun Kopi/i
			})
		).toBeInTheDocument();

		await user.keyboard('{Escape}');
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
	});

	it('hands off deep-linked video and photo selection from / overview cards to /media', async () => {
		const user = userEvent.setup();
		const { router } = renderPortalApp('/');

		await screen.findByRole('heading', {
			level: 1,
			name: /Urus pajak, sekolah, izin, hingga cek APBD dalam satu pintu/i
		});

		// Click featured photo card on home overview
		await user.click(
			screen.getByRole('button', {
				name: /Pelayanan Terpadu 28 Loket di Mal Pelayanan Publik Kota Palu/i
			})
		);

		expect(router.state.location.pathname).toBe('/media');
		const dialog = await screen.findByRole('dialog');
		expect(
			within(dialog).getByRole('heading', {
				name: /Pelayanan Terpadu 28 Loket di Mal Pelayanan Publik Kota Palu/i
			})
		).toBeInTheDocument();

		await user.click(within(dialog).getByRole('button', { name: 'Tutup penampil foto' }));
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

		// Navigate back home via breadcrumb and click featured video
		const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' });
		await user.click(within(breadcrumb).getByRole('link', { name: 'Beranda' }));
		await screen.findByRole('heading', {
			level: 1,
			name: /Urus pajak, sekolah, izin, hingga cek APBD dalam satu pintu/i
		});

		await user.click(screen.getByRole('button', { name: /VID-2026-014/i }));
		expect(router.state.location.pathname).toBe('/media');
		expect(await screen.findByTestId('active-video-title')).toHaveTextContent(
			/Tinjauan Lapangan Progres Jembatan & Koridor Logistik Pesisir Triwulan III/i
		);
	});

	it('preselects a specific video when navigated from unified search on /', async () => {
		const user = userEvent.setup();
		const { router } = renderPortalApp('/');

		await screen.findByRole('heading', {
			level: 1,
			name: /Urus pajak, sekolah, izin, hingga cek APBD dalam satu pintu/i
		});

		const searchInput = screen.getByRole('searchbox', {
			name: /Cari layanan publik, pajak kendaraan, PPDB SMA, APBD, Perda JDIH, LPSE, atau pengaduan/i
		});
		await user.type(searchInput, 'Wastra Sutra Donggala');

		const videoResult = await screen.findByRole('button', {
			name: /Pameran Wastra Sutra Donggala & Dialog Kebudayaan Sulawesi Tengah/i
		});
		await user.click(videoResult);

		expect(router.state.location.pathname).toBe('/media');
		expect(await screen.findByTestId('active-video-title')).toHaveTextContent(
			/Pameran Wastra Sutra Donggala & Dialog Kebudayaan Sulawesi Tengah/i
		);
	});
});
