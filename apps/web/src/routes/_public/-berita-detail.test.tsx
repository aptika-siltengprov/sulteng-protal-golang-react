import { cleanup, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderPortalApp } from './-portal-test-utils';

describe('Public article detail route (/berita/$slug)', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('renders the flagship article with dynamic blocks, metadata, and opens/closes the lightbox', async () => {
		const user = userEvent.setup();
		const { container, router } = renderPortalApp('/berita/rakor-koperasi-desa-2026');

		const detailPage = await screen.findByTestId('article-detail-page');
		expect(detailPage).toHaveAttribute('data-article-id', 'rakor-koperasi-desa-2026');
		expect(container.querySelector('.portal-theme')).toBeInTheDocument();

		expect(
			screen.getByRole('heading', {
				level: 1,
				name: /Rapat Koordinasi Penguatan Koperasi Kelurahan/i
			})
		).toBeInTheDocument();

		const meta = router.state.matches
			.flatMap((match) => match.meta ?? [])
			.filter((item): item is NonNullable<typeof item> => Boolean(item));
		expect(
			meta.some((m) => 'title' in m && String(m.title).includes('Rapat Koordinasi Penguatan'))
		).toBe(true);

		expect(screen.getByTestId('article-blocks-container')).toBeInTheDocument();
		expect(screen.getByRole('navigation', { name: 'Daftar isi artikel' })).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: /Perbesar foto utama/i }));
		const lightbox = await screen.findByRole('dialog');
		expect(lightbox).toBeInTheDocument();
		await user.click(within(lightbox).getByRole('button', { name: 'Tutup penampil gambar' }));
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
	});

	it('renders a graceful 404 state for an unknown article slug and navigates back to /berita', async () => {
		const user = userEvent.setup();
		const { router } = renderPortalApp('/berita/tidak-ditemukan-xyz');

		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: /tidak tersedia/i
			})
		).toBeInTheDocument();
		expect(screen.getByText(/404 · Artikel Tidak Ditemukan/i)).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Kembali ke Daftar Berita' }));
		await screen.findByTestId('news-count');
		expect(router.state.location.pathname).toBe('/berita');
	});
});
