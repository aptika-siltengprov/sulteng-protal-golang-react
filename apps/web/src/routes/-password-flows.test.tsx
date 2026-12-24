import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createMemoryHistory, createRouter, RouterProvider } from '@tanstack/react-router';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApiClient } from '@/lib/api/client';
import type { StaffMember } from '@/features/auth';
import { routeTree } from '@/routeTree.gen';

const baseStaff = {
	id: '11111111-1111-1111-1111-111111111111',
	email: 'curator@museum.org',
	displayName: 'Ada Lovelace',
	roles: ['curator', 'editor']
};

const activeStaff = {
	...baseStaff,
	mustChangePassword: false,
	tempPasswordExpiresAt: null
};

const tempStaff = {
	...baseStaff,
	mustChangePassword: true,
	tempPasswordExpiresAt: '2099-12-24T12:00:00Z'
};

const expiredTempStaff = {
	...baseStaff,
	mustChangePassword: true,
	tempPasswordExpiresAt: '2020-01-01T00:00:00Z'
};

function jsonResponse(body: unknown, status = 200) {
	return new Response(JSON.stringify(body), {
		status,
		headers: {
			'Content-Type': status >= 400 ? 'application/problem+json' : 'application/json'
		}
	});
}

function renderApp(
	initialEntry: string,
	fetchMock: typeof globalThis.fetch,
	options?: { retry?: false | number }
) {
	vi.stubGlobal('matchMedia', () => ({
		matches: false,
		addEventListener: vi.fn(),
		removeEventListener: vi.fn()
	}));
	const queryClient = new QueryClient({
		defaultOptions: {
			queries: options?.retry !== undefined ? { retry: options.retry } : { retry: false },
			mutations: { retry: false }
		}
	});
	const apiClient = createApiClient({ baseUrl: 'http://localhost', fetch: fetchMock });

	const router = createRouter({
		routeTree,
		context: { queryClient, apiClient },
		history: createMemoryHistory({ initialEntries: [initialEntry] })
	});

	render(
		<QueryClientProvider client={queryClient}>
			<RouterProvider router={router} />
		</QueryClientProvider>
	);

	return { router, queryClient };
}

describe('Forced password change flows', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('redirects Staff Member with mustChangePassword from login and /admin to /change-password until replaced', async () => {
		const user = userEvent.setup();
		let currentStaff: StaffMember | null = null;
		const changeBodies: unknown[] = [];

		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			if (req.url === 'http://localhost/api/v1/auth/me') {
				return currentStaff ? jsonResponse(currentStaff, 200) : jsonResponse({ status: 401 }, 401);
			}
			if (req.url === 'http://localhost/api/v1/auth/login' && req.method === 'POST') {
				currentStaff = tempStaff;
				return jsonResponse(tempStaff, 200);
			}
			if (req.url === 'http://localhost/api/v1/auth/change-password' && req.method === 'POST') {
				changeBodies.push(await req.json());
				currentStaff = activeStaff;
				return jsonResponse(activeStaff, 200);
			}
			if (req.url === 'http://localhost/api/v1/health') {
				return jsonResponse({ status: 'ok', database: 'up' }, 200);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderApp('/login', fetchMock);

		await user.type(await screen.findByLabelText('Email'), 'curator@museum.org');
		await user.type(screen.getByLabelText('Password'), 'TempPass123!');
		await user.click(screen.getByRole('button', { name: 'Sign in' }));

		expect(
			await screen.findByRole('heading', { name: 'Change your password' })
		).toBeInTheDocument();
		await waitFor(() => {
			expect(router.state.location.pathname).toBe('/change-password');
		});

		await router.navigate({ to: '/admin' });
		await waitFor(() => {
			expect(router.state.location.pathname).toBe('/change-password');
		});

		const submitButton = screen.getByRole('button', { name: 'Update password' });
		await user.type(screen.getByLabelText('New password'), 'weak');
		await user.click(submitButton);
		expect(changeBodies).toHaveLength(0);

		await user.clear(screen.getByLabelText('New password'));
		await user.type(screen.getByLabelText('New password'), 'NewPass1234!');
		await user.type(screen.getByLabelText('Confirm password'), 'Mismatch123!');
		await user.click(submitButton);
		expect(changeBodies).toHaveLength(0);
		expect(screen.getByText('Passwords do not match.')).toBeInTheDocument();

		await user.clear(screen.getByLabelText('Confirm password'));
		await user.type(screen.getByLabelText('Confirm password'), 'NewPass1234!');
		await user.click(submitButton);

		await waitFor(() => {
			expect(router.state.location.pathname).toBe('/admin');
			expect(screen.getByRole('main')).toHaveTextContent('Ada Lovelace');
		});
		expect(changeBodies).toEqual([{ newPassword: 'NewPass1234!' }]);
	});

	it('shows administrator recovery guidance and allows sign out when temporary password is expired', async () => {
		const user = userEvent.setup();
		let authenticated = true;

		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			if (req.url === 'http://localhost/api/v1/auth/me') {
				return authenticated
					? jsonResponse(expiredTempStaff, 200)
					: jsonResponse({ status: 401 }, 401);
			}
			if (req.url === 'http://localhost/api/v1/auth/logout' && req.method === 'POST') {
				authenticated = false;
				return new Response(null, { status: 204 });
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderApp('/admin', fetchMock);

		expect(
			await screen.findByRole('heading', { name: 'Temporary password expired' })
		).toBeInTheDocument();
		expect(screen.getByText(/contact a museum administrator/i)).toBeInTheDocument();
		expect(screen.queryByRole('button', { name: 'Update password' })).not.toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Sign out' }));

		expect(await screen.findByRole('heading', { name: 'Mee At Portal' })).toBeInTheDocument();
		await waitFor(() => {
			expect(router.state.location.pathname).toBe('/login');
		});
	});

	it('surfaces reuse error inline on forced password change', async () => {
		const user = userEvent.setup();

		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			if (req.url === 'http://localhost/api/v1/auth/me') {
				return jsonResponse(tempStaff, 200);
			}
			if (req.url === 'http://localhost/api/v1/auth/change-password' && req.method === 'POST') {
				return jsonResponse(
					{
						type: 'https://museum-portal.local/problems/validation-error',
						title: 'Validation Error',
						status: 422,
						detail: 'new password must be different from the current password'
					},
					422
				);
			}
			return new Response(null, { status: 404 });
		});

		renderApp('/change-password', fetchMock);

		await user.type(await screen.findByLabelText('New password'), 'TempPass123!');
		await user.type(screen.getByLabelText('Confirm password'), 'TempPass123!');
		await user.click(screen.getByRole('button', { name: 'Update password' }));

		const alert = await screen.findByRole('alert');
		expect(alert).toHaveTextContent('new password must be different from the current password');
	});

	it('switches to expired guidance when change-password returns 401 expired mid-session', async () => {
		const user = userEvent.setup();

		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			if (req.url === 'http://localhost/api/v1/auth/me') {
				return jsonResponse(tempStaff, 200);
			}
			if (req.url === 'http://localhost/api/v1/auth/change-password' && req.method === 'POST') {
				return jsonResponse(
					{
						type: 'https://museum-portal.local/problems/unauthorized',
						title: 'Unauthorized',
						status: 401,
						detail: 'temporary password has expired'
					},
					401
				);
			}
			return new Response(null, { status: 404 });
		});

		renderApp('/change-password', fetchMock);

		await user.type(await screen.findByLabelText('New password'), 'BrandNewPass12!');
		await user.type(screen.getByLabelText('Confirm password'), 'BrandNewPass12!');
		await user.click(screen.getByRole('button', { name: 'Update password' }));

		expect(
			await screen.findByRole('heading', { name: 'Temporary password expired' })
		).toBeInTheDocument();
		expect(screen.queryByRole('button', { name: 'Update password' })).not.toBeInTheDocument();
	});

	it('preserves expired recovery guidance on /change-password reload without retrying 401', async () => {
		const user = userEvent.setup();
		let meCalls = 0;

		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			if (req.url === 'http://localhost/api/v1/auth/me') {
				meCalls += 1;
				if (meCalls === 1) {
					return jsonResponse(
						{
							type: 'https://museum-portal.local/problems/unauthorized',
							title: 'Unauthorized',
							status: 401,
							detail: 'Temporary password has expired. Ask an administrator to reset it.'
						},
						401
					);
				}
				return jsonResponse(
					{
						type: 'https://museum-portal.local/problems/unauthorized',
						title: 'Unauthorized',
						status: 401,
						detail: 'Authentication required.'
					},
					401
				);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderApp('/change-password', fetchMock, { retry: 3 });

		expect(
			await screen.findByRole('heading', { name: 'Temporary password expired' })
		).toBeInTheDocument();
		expect(screen.getByText(/contact a museum administrator/i)).toBeInTheDocument();
		expect(screen.queryByRole('button', { name: 'Update password' })).not.toBeInTheDocument();
		expect(router.state.location.pathname).toBe('/change-password');
		expect(meCalls).toBe(1);

		await user.click(screen.getByRole('button', { name: 'Back to sign in' }));

		expect(await screen.findByRole('heading', { name: 'Mee At Portal' })).toBeInTheDocument();
		await waitFor(() => {
			expect(router.state.location.pathname).toBe('/login');
		});
	});

	it('redirects /change-password reload to /login on ordinary session revocation', async () => {
		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			if (req.url === 'http://localhost/api/v1/auth/me') {
				return jsonResponse(
					{
						type: 'https://museum-portal.local/problems/unauthorized',
						title: 'Unauthorized',
						status: 401,
						detail: 'Authentication required.'
					},
					401
				);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderApp('/change-password', fetchMock);

		expect(await screen.findByRole('heading', { name: 'Mee At Portal' })).toBeInTheDocument();
		await waitFor(() => {
			expect(router.state.location.pathname).toBe('/login');
		});
	});

	it('redirects /admin reload to /login when /auth/me reports expired temporary password', async () => {
		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			if (req.url === 'http://localhost/api/v1/auth/me') {
				return jsonResponse(
					{
						type: 'https://museum-portal.local/problems/unauthorized',
						title: 'Unauthorized',
						status: 401,
						detail: 'Temporary password has expired. Ask an administrator to reset it.'
					},
					401
				);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderApp('/admin', fetchMock, { retry: 3 });

		expect(await screen.findByRole('heading', { name: 'Mee At Portal' })).toBeInTheDocument();
		await waitFor(() => {
			expect(router.state.location.pathname).toBe('/login');
		});
	});

	it('shows an error alert when sign out fails on forced password change', async () => {
		const user = userEvent.setup();

		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			if (req.url === 'http://localhost/api/v1/auth/me') {
				return jsonResponse(expiredTempStaff, 200);
			}
			if (req.url === 'http://localhost/api/v1/auth/logout' && req.method === 'POST') {
				return jsonResponse(
					{
						type: 'https://museum-portal.local/problems/internal-error',
						title: 'Internal Server Error',
						status: 500,
						detail: 'Unable to sign out right now.'
					},
					500
				);
			}
			return new Response(null, { status: 404 });
		});

		renderApp('/change-password', fetchMock);

		expect(
			await screen.findByRole('heading', { name: 'Temporary password expired' })
		).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Sign out' }));

		const alert = await screen.findByRole('alert');
		expect(alert).toHaveTextContent('Unable to sign out. Please try again.');
	});
});

describe('Profile password change flow', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('validates distinct replacement and confirmation, keeps current session on success, and clears fields', async () => {
		const user = userEvent.setup();
		const changeBodies: unknown[] = [];

		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			if (req.url === 'http://localhost/api/v1/auth/me') {
				return jsonResponse(activeStaff, 200);
			}
			if (req.url === 'http://localhost/api/v1/auth/change-password' && req.method === 'POST') {
				changeBodies.push(await req.json());
				return jsonResponse(activeStaff, 200);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderApp('/admin/profile', fetchMock);

		expect(await screen.findByRole('heading', { name: 'Profile' })).toBeInTheDocument();

		const submitButton = screen.getByRole('button', { name: 'Update password' });
		await user.click(submitButton);
		expect(screen.getByText('Current password is required.')).toBeInTheDocument();
		expect(changeBodies).toHaveLength(0);

		await user.type(screen.getByLabelText('Current password'), 'CurrentPass1!');
		await user.type(screen.getByLabelText('New password'), 'CurrentPass1!');
		await user.type(screen.getByLabelText('Confirm new password'), 'CurrentPass1!');
		await user.click(submitButton);
		expect(
			screen.getByText('New password must be different from your current password.')
		).toBeInTheDocument();
		expect(changeBodies).toHaveLength(0);

		await user.clear(screen.getByLabelText('New password'));
		await user.clear(screen.getByLabelText('Confirm new password'));
		await user.type(screen.getByLabelText('New password'), 'BrandNewPass12!');
		await user.type(screen.getByLabelText('Confirm new password'), 'BrandNewPass12!');
		await user.click(submitButton);

		expect(
			await screen.findByText(/your current session stays active, and all other devices/i)
		).toBeInTheDocument();
		expect(router.state.location.pathname).toBe('/admin/profile');
		expect(changeBodies).toEqual([
			{ currentPassword: 'CurrentPass1!', newPassword: 'BrandNewPass12!' }
		]);
		expect(screen.getByLabelText<HTMLInputElement>('Current password').value).toBe('');
		expect(screen.getByLabelText<HTMLInputElement>('New password').value).toBe('');
		expect(screen.getByLabelText<HTMLInputElement>('Confirm new password').value).toBe('');
	});

	it('surfaces API validation errors on profile password change', async () => {
		const user = userEvent.setup();

		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			if (req.url === 'http://localhost/api/v1/auth/me') {
				return jsonResponse(activeStaff, 200);
			}
			if (req.url === 'http://localhost/api/v1/auth/change-password' && req.method === 'POST') {
				return jsonResponse(
					{
						type: 'https://museum-portal.local/problems/validation-error',
						title: 'Validation Error',
						status: 422,
						detail: 'current password is incorrect'
					},
					422
				);
			}
			return new Response(null, { status: 404 });
		});

		renderApp('/admin/profile', fetchMock);

		await user.type(await screen.findByLabelText('Current password'), 'WrongPass1!');
		await user.type(screen.getByLabelText('New password'), 'BrandNewPass12!');
		await user.type(screen.getByLabelText('Confirm new password'), 'BrandNewPass12!');
		await user.click(screen.getByRole('button', { name: 'Update password' }));

		const alert = await screen.findByRole('alert');
		expect(alert).toHaveTextContent('current password is incorrect');
	});

	it('clears session and redirects to /login when password change returns 401 for a revoked session', async () => {
		const user = userEvent.setup();
		let authenticated = true;

		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			if (req.url === 'http://localhost/api/v1/auth/me') {
				return authenticated ? jsonResponse(activeStaff, 200) : jsonResponse({ status: 401 }, 401);
			}
			if (req.url === 'http://localhost/api/v1/auth/change-password' && req.method === 'POST') {
				authenticated = false;
				return jsonResponse(
					{
						type: 'https://museum-portal.local/problems/unauthorized',
						title: 'Unauthorized',
						status: 401,
						detail: 'Authentication required.'
					},
					401
				);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderApp('/admin/profile', fetchMock);

		await user.type(await screen.findByLabelText('Current password'), 'CurrentPass1!');
		await user.type(screen.getByLabelText('New password'), 'BrandNewPass12!');
		await user.type(screen.getByLabelText('Confirm new password'), 'BrandNewPass12!');
		await user.click(screen.getByRole('button', { name: 'Update password' }));

		expect(await screen.findByRole('heading', { name: 'Mee At Portal' })).toBeInTheDocument();
		await waitFor(() => {
			expect(router.state.location.pathname).toBe('/login');
		});
	});
});
