import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
	createMemoryHistory,
	createRootRouteWithContext,
	createRoute,
	createRouter,
	Outlet,
	RouterProvider
} from '@tanstack/react-router';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { AdminPortalNavigation } from '@/features/navigation';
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
import { Route as NavigationRoute } from './navigation';

const sampleNavigation: AdminPortalNavigation = {
	variant: 'priority-rail',
	cta: {
		label: 'Lapor & PPID',
		href: '/ppid#permohonan',
		visible: true
	},
	menus: [
		{
			id: 'menu-profil',
			label: 'Profil & Daerah',
			href: '/profil',
			type: 'mega',
			visible: true,
			columns: [
				{
					id: 'col-gov',
					title: 'Pemerintahan',
					items: [
						{
							id: 'sub-visi',
							label: 'Visi & Misi',
							href: '/profil',
							children: [{ id: 'nest-rpjmd', label: 'RPJMD 2025', href: '/profil#rpjmd' }]
						}
					]
				}
			],
			spotlight: {
				kicker: 'Direktori',
				title: '49 Perangkat Daerah',
				description: 'Akses kontak resmi OPD.',
				ctaLabel: 'Buka Profil',
				href: '/profil'
			}
		},
		{
			id: 'menu-berita',
			label: 'Berita & Agenda',
			href: '/berita',
			type: 'dropdown',
			visible: true,
			items: [
				{
					id: 'sub-siaran',
					label: 'Siaran Pers',
					href: '/berita'
				}
			]
		}
	],
	version: 3,
	updatedAt: '2026-12-30T02:00:00Z',
	updatedBy: {
		id: adminSession.id,
		displayName: adminSession.displayName
	}
};

function renderNavigationApp(fetchMock: typeof globalThis.fetch) {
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
	const navigationRoute = createRoute({
		...NavigationRoute.options,
		getParentRoute: () => adminParent,
		path: '/navigation'
	});

	const queryClient = new QueryClient({
		defaultOptions: {
			queries: { retry: false },
			mutations: { retry: false }
		}
	});
	const apiClient = createApiClient({ baseUrl: 'http://localhost', fetch: fetchMock });

	const router = createRouter({
		routeTree: rootRoute.addChildren([loginRoute, adminRoute.addChildren([navigationRoute])]),
		context: { queryClient, apiClient },
		history: createMemoryHistory({ initialEntries: ['/admin/navigation'] })
	});

	render(
		<QueryClientProvider client={queryClient}>
			<RouterProvider router={router} />
		</QueryClientProvider>
	);

	return { router, queryClient };
}

describe('Admin Portal Navigation workflow', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('blocks non-administrator staff without fetching admin navigation', async () => {
		const fetchMock = withAuthSession(editorSession, () => new Response(null, { status: 404 }));

		const { router } = renderNavigationApp(fetchMock);
		await router.load();

		expect(await screen.findByText('Administrator access required')).toBeInTheDocument();
		expect(
			fetchMock.mock.calls.some(([input]) =>
				(input as Request).url.includes('/api/v1/admin/navigation')
			)
		).toBe(false);
	});

	it('renders current mode, CTA, menus, and metadata including null actor fallback', async () => {
		const fetchMock = withAuthSession(adminSession, (req, url) => {
			if (url.pathname === '/api/v1/admin/navigation' && req.method === 'GET') {
				return jsonResponse({ ...sampleNavigation, updatedBy: null }, 200);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderNavigationApp(fetchMock);
		await router.load();

		expect(await screen.findByDisplayValue('Lapor & PPID')).toBeInTheDocument();
		expect(screen.getByDisplayValue('/ppid#permohonan')).toBeInTheDocument();
		expect(screen.getByTestId('navigation-live-preview')).toHaveAttribute(
			'data-variant',
			'priority-rail'
		);
		expect(screen.getByText(/\(initial seed\)/i)).toBeInTheDocument();
		expect(screen.getByText(/v3/)).toBeInTheDocument();
		expect(screen.getByRole('button', { name: /Kinetic Priority\+ Rail/i })).toHaveAttribute(
			'aria-pressed',
			'true'
		);
	});

	it('switches navigation mode, updates preview and unsaved indicator, and discards cleanly', async () => {
		const user = userEvent.setup();
		let putCount = 0;
		const fetchMock = withAuthSession(adminSession, (req, url) => {
			if (url.pathname === '/api/v1/admin/navigation' && req.method === 'GET') {
				return jsonResponse(sampleNavigation, 200);
			}
			if (url.pathname === '/api/v1/admin/navigation' && req.method === 'PUT') {
				putCount += 1;
				return jsonResponse(sampleNavigation, 200);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderNavigationApp(fetchMock);
		await router.load();

		await screen.findByDisplayValue('Lapor & PPID');
		expect(screen.queryByText('Unsaved changes')).not.toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: /Editorial Master Index/i }));
		expect(screen.getByText('Unsaved changes')).toBeInTheDocument();
		expect(screen.getByTestId('navigation-live-preview')).toHaveAttribute(
			'data-variant',
			'editorial-index'
		);
		expect(putCount).toBe(0);

		await user.click(screen.getByRole('button', { name: 'Discard' }));
		expect(screen.queryByText('Unsaved changes')).not.toBeInTheDocument();
		expect(screen.getByTestId('navigation-live-preview')).toHaveAttribute(
			'data-variant',
			'priority-rail'
		);
	});

	it('edits primary CTA and reflects changes in live preview', async () => {
		const user = userEvent.setup();
		const fetchMock = withAuthSession(adminSession, (req, url) => {
			if (url.pathname === '/api/v1/admin/navigation' && req.method === 'GET') {
				return jsonResponse(sampleNavigation, 200);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderNavigationApp(fetchMock);
		await router.load();

		const ctaInput = await screen.findByRole('textbox', { name: 'CTA label' });
		ctaInput.focus();
		await user.clear(ctaInput);
		await user.type(ctaInput, 'Hubungi Kami');

		const preview = screen.getByTestId('navigation-live-preview');
		expect(within(preview).getByRole('link', { name: 'Hubungi Kami' })).toBeInTheDocument();
		expect(screen.getByText('Unsaved changes')).toBeInTheDocument();

		await user.click(screen.getByRole('switch', { name: 'Visible' }));
		expect(within(preview).queryByRole('link', { name: 'Hubungi Kami' })).not.toBeInTheDocument();
	});

	it('switches preview viewports, intercepts link clicks, and opens fullscreen preview', async () => {
		const user = userEvent.setup();
		const fetchMock = withAuthSession(adminSession, (req, url) => {
			if (url.pathname === '/api/v1/admin/navigation' && req.method === 'GET') {
				return jsonResponse(sampleNavigation, 200);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderNavigationApp(fetchMock);
		await router.load();

		await screen.findByDisplayValue('Lapor & PPID');

		const viewport = screen.getByTestId('navigation-preview-viewport');
		expect(viewport).toHaveAttribute('data-portal-preview', 'true');
		expect(viewport).toHaveAttribute('data-viewport-width', '1280');
		expect(viewport).toHaveClass('@container');

		await user.click(screen.getByRole('button', { name: 'Mobile' }));
		expect(viewport).toHaveAttribute('data-viewport-width', '390');

		await user.click(screen.getByRole('button', { name: 'Tablet' }));
		expect(viewport).toHaveAttribute('data-viewport-width', '768');

		await user.click(screen.getByRole('button', { name: 'Large' }));
		expect(viewport).toHaveAttribute('data-viewport-width', '1440');

		await user.click(within(viewport).getByRole('link', { name: 'Lapor & PPID' }));
		expect(screen.getByTestId('preview-last-href')).toHaveTextContent(
			'Would navigate to /ppid#permohonan'
		);

		await user.click(screen.getByRole('button', { name: 'Expand' }));
		expect(
			await screen.findByRole('heading', { name: 'Live Preview — Fullscreen' })
		).toBeInTheDocument();
	});

	it('supports 3-level menu CRUD and saves payload with optimistic locking version', async () => {
		const user = userEvent.setup();
		let currentNavigation: AdminPortalNavigation = sampleNavigation;
		let savedBody: Record<string, unknown> | null = null;
		const fetchMock = withAuthSession(adminSession, async (req, url) => {
			if (url.pathname === '/api/v1/admin/navigation' && req.method === 'GET') {
				return jsonResponse(currentNavigation, 200);
			}
			if (url.pathname === '/api/v1/admin/navigation' && req.method === 'PUT') {
				savedBody = (await req.json()) as Record<string, unknown>;
				currentNavigation = {
					...sampleNavigation,
					...(savedBody as Partial<AdminPortalNavigation>),
					version: 4,
					updatedAt: '2026-12-30T06:00:00Z',
					updatedBy: { id: adminSession.id, displayName: 'Updated Admin' }
				};
				return jsonResponse(currentNavigation, 200);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderNavigationApp(fetchMock);
		await router.load();

		await screen.findByDisplayValue('Lapor & PPID');

		await user.click(screen.getByRole('button', { name: 'Add menu' }));
		const addDialog = await screen.findByRole('dialog');
		await user.type(within(addDialog).getByLabelText('Menu label'), 'Transparansi');
		await user.click(within(addDialog).getByRole('button', { name: 'Create menu' }));

		const preview = screen.getByTestId('navigation-live-preview');
		expect(within(preview).getByText('Transparansi')).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Edit Transparansi' }));
		const editDialog = await screen.findByRole('dialog');
		expect(
			within(editDialog).getByRole('heading', { name: 'Edit menu: Transparansi' })
		).toBeInTheDocument();
		expect(within(editDialog).queryByText(/Columns \(Level 2/i)).not.toBeInTheDocument();
		expect(within(editDialog).queryByPlaceholderText('Add level-3 link')).not.toBeInTheDocument();
		await user.click(within(editDialog).getByRole('button', { name: 'Done' }));

		await user.click(screen.getByRole('button', { name: 'Edit mega-menu for Profil & Daerah' }));
		const megaDialog = await screen.findByRole('dialog');
		const childInput = within(megaDialog).getByPlaceholderText('Add level-3 link');
		await user.type(childInput, 'Laporan APBD');
		await user.click(within(megaDialog).getByRole('button', { name: 'Add child' }));
		expect(within(megaDialog).getByDisplayValue('Laporan APBD')).toBeInTheDocument();
		await user.click(within(megaDialog).getByRole('button', { name: 'Done' }));

		await user.click(
			screen.getByRole('button', { name: 'Edit dropdown items for Berita & Agenda' })
		);
		const dropdownDialog = await screen.findByRole('dialog');
		expect(within(dropdownDialog).getByDisplayValue('Siaran Pers')).toBeInTheDocument();
		await user.click(within(dropdownDialog).getByRole('button', { name: 'Done' }));

		await user.click(screen.getByRole('button', { name: 'Toggle visibility for Transparansi' }));
		await user.click(screen.getByRole('button', { name: 'Move Transparansi up' }));

		await user.click(screen.getByRole('button', { name: 'Delete Berita & Agenda' }));

		await user.click(screen.getByRole('button', { name: 'Save' }));
		expect(await screen.findByText('Portal navigation saved.')).toBeInTheDocument();
		expect(screen.getByText(/Updated Admin/)).toBeInTheDocument();
		expect(screen.getByText(/v4/)).toBeInTheDocument();

		expect(savedBody).toMatchObject({
			variant: 'priority-rail',
			version: 3
		});
		const savedMenus = (savedBody as unknown as { menus: Array<{ label: string }> }).menus;
		expect(savedMenus.some((m) => m.label === 'Transparansi')).toBe(true);
		expect(savedMenus.some((m) => m.label === 'Berita & Agenda')).toBe(false);
	});

	it('adds and edits a mega-menu column, item, and spotlight card', async () => {
		const user = userEvent.setup();
		const fetchMock = withAuthSession(adminSession, (req, url) => {
			if (url.pathname === '/api/v1/admin/navigation' && req.method === 'GET') {
				return jsonResponse(sampleNavigation, 200);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderNavigationApp(fetchMock);
		await router.load();

		await screen.findByDisplayValue('Lapor & PPID');

		await user.click(screen.getByRole('button', { name: 'Edit mega-menu for Profil & Daerah' }));
		const megaDialog = await screen.findByRole('dialog');

		const colTitleInput = within(megaDialog).getByRole('textbox', { name: 'Column title' });
		await user.clear(colTitleInput);
		expect(colTitleInput).toHaveValue('');
		await user.type(colTitleInput, 'Layanan Utama');
		expect(colTitleInput).toHaveValue('Layanan Utama');

		await user.type(within(megaDialog).getByLabelText('New column title'), 'Publikasi');
		await user.click(within(megaDialog).getByRole('button', { name: 'Add column' }));
		expect(within(megaDialog).getByDisplayValue('Publikasi')).toBeInTheDocument();

		await user.type(within(megaDialog).getByLabelText('New item in Publikasi'), 'Dokumen Resmi');
		await user.type(within(megaDialog).getByLabelText('New item href in Publikasi'), '/dokumen');
		const addItemButtons = within(megaDialog).getAllByRole('button', { name: 'Add item' });
		const lastAddItemButton = addItemButtons.at(-1);
		if (!lastAddItemButton) throw new Error('Expected an Add item button for Publikasi column');
		await user.click(lastAddItemButton);
		expect(within(megaDialog).getByDisplayValue('Dokumen Resmi')).toBeInTheDocument();

		const spotlightTitle = within(megaDialog).getByLabelText('Title');
		await user.clear(spotlightTitle);
		await user.type(spotlightTitle, 'Portal Satu Data');
		expect(spotlightTitle).toHaveValue('Portal Satu Data');

		await user.click(within(megaDialog).getByRole('button', { name: 'Done' }));

		expect(screen.getByText('Unsaved changes')).toBeInTheDocument();
	});

	it('exports and validates JSON Schema without stress-test button and resets on discard', async () => {
		const user = userEvent.setup();
		const fetchMock = withAuthSession(adminSession, (req, url) => {
			if (url.pathname === '/api/v1/admin/navigation' && req.method === 'GET') {
				return jsonResponse(sampleNavigation, 200);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderNavigationApp(fetchMock);
		await router.load();

		await screen.findByDisplayValue('Lapor & PPID');
		await user.click(screen.getByRole('tab', { name: 'JSON Schema' }));

		expect(screen.queryByText(/Muat Uji Padat/i)).not.toBeInTheDocument();

		const textarea = screen.getByLabelText('Navigation JSON schema') as HTMLTextAreaElement;
		expect(textarea.value).toContain('Profil & Daerah');

		fireEvent.change(textarea, { target: { value: '{broken json' } });
		await user.click(screen.getByRole('button', { name: 'Apply JSON to draft' }));
		expect(await screen.findByText('Invalid JSON schema')).toBeInTheDocument();

		const imported = [
			{ id: 'menu-home', label: 'Beranda Baru', href: '/', type: 'link', visible: true }
		];
		fireEvent.change(textarea, { target: { value: JSON.stringify(imported, null, 2) } });
		await user.click(screen.getByRole('button', { name: 'Apply JSON to draft' }));
		expect(
			await screen.findByText('Applied 1 top-level menus to draft. Save to publish.')
		).toBeInTheDocument();
		expect(screen.getByText('Unsaved changes')).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Discard' }));
		const resetTextarea = screen.getByLabelText('Navigation JSON schema') as HTMLTextAreaElement;
		expect(resetTextarea.value).toContain('Profil & Daerah');
		expect(resetTextarea.value).not.toContain('Beranda Baru');
		expect(screen.queryByText('Unsaved changes')).not.toBeInTheDocument();
	});

	it('handles 409 Conflict with a one-click Reload button', async () => {
		const user = userEvent.setup();
		let shouldReturnLatest = false;
		const fetchMock = withAuthSession(adminSession, (req, url) => {
			if (url.pathname === '/api/v1/admin/navigation' && req.method === 'GET') {
				if (shouldReturnLatest) {
					return jsonResponse(
						{
							...sampleNavigation,
							cta: { label: 'Server Latest CTA', href: '/latest', visible: true },
							version: 5,
							updatedAt: '2026-12-30T08:00:00Z'
						},
						200
					);
				}
				return jsonResponse(sampleNavigation, 200);
			}
			if (url.pathname === '/api/v1/admin/navigation' && req.method === 'PUT') {
				shouldReturnLatest = true;
				return jsonResponse(
					{
						type: 'https://gov-portal.local/problems/conflict',
						title: 'Conflict',
						status: 409,
						detail: 'Navigation was updated by another administrator.'
					},
					409
				);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderNavigationApp(fetchMock);
		await router.load();

		const ctaInput = await screen.findByRole('textbox', { name: 'CTA label' });
		ctaInput.focus();
		await user.clear(ctaInput);
		await user.type(ctaInput, 'Stale Edit');
		await user.click(screen.getByRole('button', { name: 'Save' }));

		expect(await screen.findByText('Conflict detected')).toBeInTheDocument();
		expect(
			screen.getByText('Navigation was updated by another administrator.')
		).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Reload' }));
		expect(await screen.findByDisplayValue('Server Latest CTA')).toBeInTheDocument();
		expect(screen.queryByText('Unsaved changes')).not.toBeInTheDocument();
		expect(screen.getByText(/v5/)).toBeInTheDocument();
	});

	it('displays 422 validation error Problem Details message clearly', async () => {
		const user = userEvent.setup();
		const fetchMock = withAuthSession(adminSession, (req, url) => {
			if (url.pathname === '/api/v1/admin/navigation' && req.method === 'GET') {
				return jsonResponse(sampleNavigation, 200);
			}
			if (url.pathname === '/api/v1/admin/navigation' && req.method === 'PUT') {
				return jsonResponse(
					{
						type: 'https://gov-portal.local/problems/validation',
						title: 'Validation Error',
						status: 422,
						detail: 'CTA href must start with / or https://.'
					},
					422
				);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderNavigationApp(fetchMock);
		await router.load();

		const hrefInput = await screen.findByLabelText('CTA href');
		await user.clear(hrefInput);
		await user.type(hrefInput, 'javascript:alert(1)');
		await user.click(screen.getByRole('button', { name: 'Save' }));

		expect(await screen.findByText('Validation error')).toBeInTheDocument();
		expect(screen.getByText('CTA href must start with / or https://.')).toBeInTheDocument();
	});

	it('redirects to login on 401 session expiry when saving', async () => {
		const user = userEvent.setup();
		const fetchMock = withAuthSession(adminSession, (req, url) => {
			if (url.pathname === '/api/v1/admin/navigation' && req.method === 'GET') {
				return jsonResponse(sampleNavigation, 200);
			}
			if (url.pathname === '/api/v1/admin/navigation' && req.method === 'PUT') {
				return jsonResponse({ title: 'Unauthorized', detail: 'Session expired.' }, 401);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderNavigationApp(fetchMock);
		await router.load();

		const ctaInput = await screen.findByRole('textbox', { name: 'CTA label' });
		ctaInput.focus();
		await user.clear(ctaInput);
		await user.type(ctaInput, 'Expired Session');
		await user.click(screen.getByRole('button', { name: 'Save' }));

		await waitFor(() => {
			expect(router.state.location.pathname).toBe('/login');
			expect(router.state.location.search).toMatchObject({ redirect: '/admin/navigation' });
		});
	});
});
