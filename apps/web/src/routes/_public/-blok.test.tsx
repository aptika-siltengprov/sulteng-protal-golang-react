import { cleanup, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { renderPortalApp } from './-portal-test-utils';

describe('Public block catalogue route (/blok)', () => {
	afterEach(() => {
		cleanup();
		window.localStorage.clear();
	});

	it('renders the showcase page with all 22 modular blocks', async () => {
		renderPortalApp('/blok');

		expect(await screen.findByTestId('all-blocks-showcase-page')).toBeInTheDocument();
		expect(screen.getByText(/Seluruh blok halaman informatif dalam satu katalog/i)).toBeVisible();
	});
});
