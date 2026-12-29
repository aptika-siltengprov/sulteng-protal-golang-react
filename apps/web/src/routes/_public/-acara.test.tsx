import { cleanup, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { renderPortalApp } from './-portal-test-utils';

describe('Public events routes (/acara and /acara/$slug)', () => {
	afterEach(() => {
		cleanup();
	});

	it('renders the events index page with filters and navigates to an event detail page', async () => {
		const user = userEvent.setup();
		const { router } = renderPortalApp('/acara');

		expect(await screen.findByTestId('events-index-page')).toBeInTheDocument();
		expect(screen.getByTestId('events-count')).toHaveTextContent('Menampilkan 6 dari 6 acara');

		const formatGroup = screen.getByRole('group', { name: 'Saring format acara' });
		await user.click(within(formatGroup).getByRole('button', { name: 'Daring' }));
		expect(screen.getByTestId('events-count')).toHaveTextContent('Menampilkan 1 dari 6 acara');

		await user.click(screen.getByRole('button', { name: 'Reset Filter' }));
		expect(screen.getByTestId('events-count')).toHaveTextContent('Menampilkan 6 dari 6 acara');

		await user.click(screen.getByRole('button', { name: 'Buka Detail & Daftar' }));
		expect(await screen.findByTestId('event-detail-page')).toBeInTheDocument();
		expect(router.state.location.pathname).toBe('/acara/agenda-digital-marketing');
	});

	it('validates and submits the RSVP registration form on the event detail page', async () => {
		const user = userEvent.setup();
		renderPortalApp('/acara/agenda-digital-marketing');

		expect(await screen.findByTestId('event-detail-page')).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Konfirmasi Pendaftaran Acara' }));
		expect(
			screen.getByText(/Masukkan nama lengkap peserta minimal 3 karakter/i)
		).toBeInTheDocument();

		await user.type(screen.getByLabelText('Nama Lengkap Peserta'), 'Siti Aminah');
		await user.type(screen.getByLabelText('Email Aktif'), 'siti@example.go.id');
		await user.type(screen.getByLabelText('No. Telepon / WhatsApp'), '081234567890');
		await user.click(screen.getByRole('button', { name: 'Konfirmasi Pendaftaran Acara' }));

		const confirmation = await screen.findByTestId('event-registration-confirmation');
		expect(confirmation).toHaveTextContent('EV-2027-01-0101');
		expect(confirmation).toHaveTextContent('Siti Aminah');
	});

	it('renders a not-found state for unknown event slugs', async () => {
		renderPortalApp('/acara/tidak-ditemukan');

		expect(await screen.findByText(/404 · Acara Tidak Ditemukan/i)).toBeInTheDocument();
	});
});
