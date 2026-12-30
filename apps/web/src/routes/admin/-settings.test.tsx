import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
	createMemoryHistory,
	createRootRouteWithContext,
	createRoute,
	createRouter,
	Outlet,
	RouterProvider
} from '@tanstack/react-router';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { SiteSettings } from '@/features/site-settings';
import { createApiClient } from '@/lib/api/client';
import {
	adminSession,
	editorSession,
	jsonResponse,
	withAuthSession
} from '../-taxonomy-test-utils';
import type { RouterContext } from '../__root';
import { Route as AdminRoute } from '../admin';
import { Route as LoginRoute } from '../login';
import { Route as SettingsRoute } from './settings';

const sampleSettings: SiteSettings = {
	portalName: 'Pemprov Sulteng',
	portalDomain: 'sultengprov.go.id',
	agencyName: 'Diskominfo Sulawesi Tengah',
	portalDescription: 'Portal resmi Pemerintah Provinsi Sulawesi Tengah.',
	copyrightText: '© 2026 Diskominfo Sulawesi Tengah',
	officeName: 'Kantor Gubernur',
	officeAddress: 'Jl. Dr. Sam Ratulangi No. 101, Palu',
	officePhone: '(0451) 421111',
	officialEmail: 'ppid@sultengprov.go.id',
	serviceHoursLabel: 'Senin - Jumat, 08.00 - 16.00 WITA',
	helpdeskWhatsapp: '628114500112',
	officeMapsUrl: 'https://maps.google.com/?q=Palu',
	trustNote: 'Dilindungi UU PDP',
	standardsNote: 'WCAG 2.2 AA',
	hotlines: [
		{
			id: 'hotline-112',
			label: 'Darurat Terpadu',
			shortLabel: 'Darurat',
			number: '112',
			note: 'Gratis 24 Jam',
			showInTopBar: true,
			showInFooter: true,
			sortOrder: 0
		}
	],
	socialLinks: [
		{
			id: 'social-ig',
			platform: 'instagram',
			label: 'Instagram Resmi',
			url: 'https://instagram.com/pemprovsulteng',
			sortOrder: 0
		}
	],
	updatedAt: '2026-12-30T01:00:00Z',
	updatedBy: {
		id: adminSession.id,
		displayName: adminSession.displayName
	}
};

function renderSettingsApp(fetchMock: typeof globalThis.fetch) {
	vi.stubGlobal('matchMedia', () => ({
		matches: false,
		addEventListener: vi.fn(),
		removeEventListener: vi.fn()
	}));

	const rootRoute = createRootRouteWithContext<RouterContext>()({
		component: () => <Outlet />
	});
	const loginRoute = createRoute({
		getParentRoute: () => rootRoute,
		path: '/login',
		validateSearch: LoginRoute.options.validateSearch,
		component: LoginRoute.options.component
	});
	const adminRoute = createRoute({
		getParentRoute: () => rootRoute,
		path: '/admin',
		ssr: false,
		staticData: AdminRoute.options.staticData,
		beforeLoad: AdminRoute.options.beforeLoad,
		component: AdminRoute.options.component
	});
	const adminParent = adminRoute as unknown as typeof AdminRoute;
	const settingsRoute = createRoute({
		...SettingsRoute.options,
		getParentRoute: () => adminParent,
		path: '/settings'
	});

	const queryClient = new QueryClient({
		defaultOptions: {
			queries: { retry: false },
			mutations: { retry: false }
		}
	});
	const apiClient = createApiClient({ baseUrl: 'http://localhost', fetch: fetchMock });

	const router = createRouter({
		routeTree: rootRoute.addChildren([loginRoute, adminRoute.addChildren([settingsRoute])]),
		context: { queryClient, apiClient },
		history: createMemoryHistory({ initialEntries: ['/admin/settings'] })
	});

	render(
		<QueryClientProvider client={queryClient}>
			<RouterProvider router={router} />
		</QueryClientProvider>
	);

	return { router, queryClient };
}

describe('Admin Site Settings workflow', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('blocks non-administrator staff without fetching site settings', async () => {
		const fetchMock = withAuthSession(editorSession, () => new Response(null, { status: 404 }));

		const { router } = renderSettingsApp(fetchMock);
		await router.load();

		expect(await screen.findByText('Administrator access required')).toBeInTheDocument();
		expect(
			fetchMock.mock.calls.some(([input]) =>
				(input as Request).url.includes('/api/v1/site-settings')
			)
		).toBe(false);
	});

	it('shows a load error and retries successfully', async () => {
		const user = userEvent.setup();
		let shouldFail = true;
		const fetchMock = withAuthSession(adminSession, (req, url) => {
			if (url.pathname === '/api/v1/site-settings' && req.method === 'GET') {
				if (shouldFail) {
					return jsonResponse({ title: 'Server error', detail: 'Database unavailable.' }, 500);
				}
				return jsonResponse(sampleSettings, 200);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderSettingsApp(fetchMock);
		await router.load();

		expect(await screen.findByText('Unable to load Site Settings')).toBeInTheDocument();
		shouldFail = false;
		await user.click(screen.getByRole('button', { name: 'Retry' }));

		expect(await screen.findByDisplayValue('Pemprov Sulteng')).toBeInTheDocument();
	});

	it('validates required fields, supports reset on dirty changes, and saves updates', async () => {
		const user = userEvent.setup();
		let putCount = 0;
		const fetchMock = withAuthSession(adminSession, async (req, url) => {
			if (url.pathname === '/api/v1/site-settings' && req.method === 'GET') {
				return jsonResponse(sampleSettings, 200);
			}
			if (url.pathname === '/api/v1/site-settings' && req.method === 'PUT') {
				putCount += 1;
				const body = (await req.json()) as Record<string, unknown>;
				return jsonResponse(
					{
						...sampleSettings,
						...body,
						updatedAt: '2026-12-30T05:00:00Z'
					},
					200
				);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderSettingsApp(fetchMock);
		await router.load();

		const portalNameInput = await screen.findByDisplayValue('Pemprov Sulteng');
		await user.clear(portalNameInput);
		expect(screen.getByRole('button', { name: 'Reset changes' })).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Save settings' }));
		expect(
			await screen.findByText('Please review the highlighted fields before saving.')
		).toBeInTheDocument();
		expect(putCount).toBe(0);

		await user.click(screen.getByRole('button', { name: 'Reset changes' }));
		expect(screen.getByDisplayValue('Pemprov Sulteng')).toBeInTheDocument();

		const inputAfterReset = screen.getByDisplayValue('Pemprov Sulteng');
		await user.clear(inputAfterReset);
		await user.type(inputAfterReset, 'Pemprov Sulteng Updated');
		await user.click(screen.getByRole('button', { name: 'Save settings' }));

		expect(await screen.findByText('Site settings saved.')).toBeInTheDocument();
		expect(putCount).toBe(1);
	});

	it('displays server errors on save failure', async () => {
		const user = userEvent.setup();
		const fetchMock = withAuthSession(adminSession, (req, url) => {
			if (url.pathname === '/api/v1/site-settings' && req.method === 'GET') {
				return jsonResponse(sampleSettings, 200);
			}
			if (url.pathname === '/api/v1/site-settings' && req.method === 'PUT') {
				return jsonResponse({ title: 'Save failed', detail: 'Unable to persist settings.' }, 500);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderSettingsApp(fetchMock);
		await router.load();

		const portalNameInput = await screen.findByDisplayValue('Pemprov Sulteng');
		await user.clear(portalNameInput);
		await user.type(portalNameInput, 'Pemprov Fail');
		await user.click(screen.getByRole('button', { name: 'Save settings' }));

		expect(await screen.findByText('Unable to persist settings.')).toBeInTheDocument();
	});

	it('redirects to login on 401 session expiry when saving', async () => {
		const user = userEvent.setup();
		const fetchMock = withAuthSession(adminSession, (req, url) => {
			if (url.pathname === '/api/v1/site-settings' && req.method === 'GET') {
				return jsonResponse(sampleSettings, 200);
			}
			if (url.pathname === '/api/v1/site-settings' && req.method === 'PUT') {
				return jsonResponse({ title: 'Unauthorized', detail: 'Session expired.' }, 401);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderSettingsApp(fetchMock);
		await router.load();

		const portalNameInput = await screen.findByDisplayValue('Pemprov Sulteng');
		await user.clear(portalNameInput);
		await user.type(portalNameInput, 'Pemprov Expired');
		await user.click(screen.getByRole('button', { name: 'Save settings' }));

		await waitFor(() => {
			expect(router.state.location.pathname).toBe('/login');
			expect(router.state.location.search).toMatchObject({ redirect: '/admin/settings' });
		});
	});

	it('allows choosing icons for hotlines and social links and persists them', async () => {
		const user = userEvent.setup();
		let savedBody: Record<string, unknown> | null = null;
		const fetchMock = withAuthSession(adminSession, async (req, url) => {
			if (url.pathname === '/api/v1/site-settings' && req.method === 'GET') {
				return jsonResponse(sampleSettings, 200);
			}
			if (url.pathname === '/api/v1/site-settings' && req.method === 'PUT') {
				const body = (await req.json()) as Record<string, unknown>;
				savedBody = body;
				return jsonResponse(
					{
						...sampleSettings,
						...body,
						updatedAt: '2026-12-30T06:00:00Z'
					},
					200
				);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderSettingsApp(fetchMock);
		await router.load();

		await screen.findByDisplayValue('Pemprov Sulteng');
		await user.click(screen.getByRole('radio', { name: 'Emergency Alert' }));
		await user.click(screen.getByRole('radio', { name: 'Broadcast' }));
		await user.click(screen.getByRole('button', { name: 'Save settings' }));

		expect(await screen.findByText('Site settings saved.')).toBeInTheDocument();
		const hotlines = (savedBody as { hotlines?: Array<{ icon?: string }> } | null)?.hotlines;
		const socialLinks = (savedBody as { socialLinks?: Array<{ icon?: string }> } | null)
			?.socialLinks;
		expect(hotlines?.[0]?.icon).toBe('alarm-warning');
		expect(socialLinks?.[0]?.icon).toBe('broadcast');
	});
});
