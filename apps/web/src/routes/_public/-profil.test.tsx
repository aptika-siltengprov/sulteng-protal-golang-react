import { cleanup, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderPortalApp } from './-portal-test-utils';

describe('Provincial profile and agency directory page (/profil)', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('renders leadership, vision/mission, regional stats, and OPD directory inside .portal-theme with route metadata', async () => {
		const { container, router } = renderPortalApp('/profil');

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
		renderPortalApp('/profil');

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
		const { router } = renderPortalApp('/');

		await screen.findByRole('heading', {
			level: 1,
			name: /Urus pajak, sekolah, izin, hingga cek APBD dalam satu pintu/i
		});

		const nav = screen.getByRole('navigation', { name: 'Navigasi portal utama' });
		const profilTrigger = within(nav).getByRole('button', { name: 'Profil & Daerah' });
		await user.click(profilTrigger);
		const panel = screen.getByRole('region', { name: 'Panel menu Profil & Daerah' });
		await user.click(within(panel).getByRole('link', { name: /Buka Profil Daerah/i }));

		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: /Mandat pelayanan yang terbuka, terukur, dan melayani 13 kabupaten\/kota/i
			})
		).toBeInTheDocument();
		expect(router.state.location.pathname).toBe('/profil');
		expect(profilTrigger).toHaveAttribute('aria-current', 'page');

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
