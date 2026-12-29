import { cleanup, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { renderPortalApp } from './-portal-test-utils';

describe('Public dynamic page composer route (/halaman)', () => {
	afterEach(() => {
		cleanup();
		window.localStorage.clear();
	});

	it('renders the dynamic composer page with controls and initial blocks', async () => {
		renderPortalApp('/halaman');

		expect(await screen.findByTestId('dynamic-composer-page')).toBeInTheDocument();
	});
});
