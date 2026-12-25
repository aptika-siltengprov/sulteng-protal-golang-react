import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
	createMemoryHistory,
	createRootRouteWithContext,
	createRoute,
	createRouter,
	Outlet,
	RouterProvider
} from '@tanstack/react-router';
import { render } from '@testing-library/react';
import { vi } from 'vitest';
import type { StaffMember } from '@/features/auth';
import { createApiClient } from '@/lib/api/client';
import type { RouterContext } from './__root';
import { Route as AdminRoute } from './admin';
import { Route as IndexRoute } from './admin/index';
import { Route as CategoriesRoute } from './admin/taxonomy/categories';
import { Route as TagsRoute } from './admin/taxonomy/tags';
import { Route as LoginRoute } from './login';

export const adminSession: StaffMember = {
	id: '11111111-1111-1111-1111-111111111111',
	email: 'admin@gov.local',
	displayName: 'Grace Hopper',
	roles: ['administrator'],
	mustChangePassword: false,
	tempPasswordExpiresAt: null
};

export const operatorSession: StaffMember = {
	id: '22222222-2222-2222-2222-222222222222',
	email: 'operator@gov.local',
	displayName: 'Ada Lovelace',
	roles: ['operator'],
	mustChangePassword: false,
	tempPasswordExpiresAt: null
};

export const editorSession: StaffMember = {
	id: '33333333-3333-3333-3333-333333333333',
	email: 'editor@gov.local',
	displayName: 'Margaret Hamilton',
	roles: ['editor'],
	mustChangePassword: false,
	tempPasswordExpiresAt: null
};

export function jsonResponse(body: unknown, status = 200) {
	return new Response(JSON.stringify(body), {
		status,
		headers: {
			'Content-Type': status >= 400 ? 'application/problem+json' : 'application/json'
		}
	});
}

function stubMatchMedia() {
	vi.stubGlobal('matchMedia', () => ({
		matches: false,
		addEventListener: vi.fn(),
		removeEventListener: vi.fn()
	}));
}

export function withAuthSession(
	session: StaffMember,
	handler: (req: Request, url: URL) => Response | Promise<Response>
) {
	return vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
		const req = input as Request;
		const url = new URL(req.url);
		if (url.pathname === '/api/v1/auth/me') {
			return jsonResponse(session, 200);
		}
		return handler(req, url);
	});
}

function buildProductionTaxonomyTestRouteTree() {
	// Reuse production route definitions without __root.tsx's <html>/<body> wrapper,
	// which conflicts with Base UI portal rendering inside jsdom.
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
	const adminIndexRoute = createRoute({
		getParentRoute: () => adminParent,
		path: '/',
		ssr: false,
		staticData: IndexRoute.options.staticData,
		component: IndexRoute.options.component
	});
	const categoriesRoute = createRoute({
		...CategoriesRoute.options,
		getParentRoute: () => adminParent,
		path: '/taxonomy/categories'
	});
	const tagsRoute = createRoute({
		...TagsRoute.options,
		getParentRoute: () => adminParent,
		path: '/taxonomy/tags'
	});
	return rootRoute.addChildren([
		loginRoute,
		adminRoute.addChildren([adminIndexRoute, categoriesRoute, tagsRoute])
	]);
}

export function renderTaxonomyApp(initialEntry: string, fetchMock: typeof globalThis.fetch) {
	stubMatchMedia();
	const queryClient = new QueryClient({
		defaultOptions: {
			queries: { retry: false },
			mutations: { retry: false }
		}
	});
	const apiClient = createApiClient({ baseUrl: 'http://localhost', fetch: fetchMock });

	const router = createRouter({
		routeTree: buildProductionTaxonomyTestRouteTree(),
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
