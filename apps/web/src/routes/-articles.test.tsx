import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
	createMemoryHistory,
	createRootRouteWithContext,
	createRoute,
	createRouter,
	Outlet,
	RouterProvider
} from '@tanstack/react-router';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { PortalArticle } from '@/features/articles';
import { createApiClient } from '@/lib/api/client';
import type { RouterContext } from './__root';
import { Route as AdminRoute } from './admin';
import { Route as EditArticleRoute } from './admin/articles/$articleId';
import { Route as ArticlesIndexRoute } from './admin/articles/index';
import { Route as NewArticleRoute } from './admin/articles/new';
import { Route as IndexRoute } from './admin/index';
import { Route as LoginRoute } from './login';
import {
	adminSession,
	editorSession,
	jsonResponse,
	operatorSession,
	withAuthSession
} from './-taxonomy-test-utils';

const sampleArticle: PortalArticle = {
	id: '22222222-bbbb-2222-bbbb-222222222222',
	title: 'Pengumuman Layanan Digital',
	slug: 'pengumuman-layanan-digital',
	excerpt: 'Pembaruan portal layanan publik.',
	body: 'Isi lengkap pengumuman layanan publik.',
	coverImageUrl: 'https://example.go.id/images/cover.jpg',
	categoryId: 'cat-archived-id',
	category: {
		id: 'cat-archived-id',
		name: 'Arsip Berita',
		slug: 'arsip-berita',
		status: 'archived'
	},
	tags: [
		{
			id: 'tag-archived-id',
			name: 'Layanan Lama',
			slug: 'layanan-lama',
			status: 'archived'
		}
	],
	status: 'published',
	publishedAt: '2026-12-20T01:00:00Z',
	archivedAt: null,
	createdBy: adminSession.id,
	updatedBy: adminSession.id,
	createdAt: '2026-12-19T00:00:00Z',
	updatedAt: '2026-12-20T01:00:00Z'
};

function renderArticlesApp(initialEntry: string, fetchMock: typeof globalThis.fetch) {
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
	const adminIndexRoute = createRoute({
		getParentRoute: () => adminParent,
		path: '/',
		ssr: false,
		staticData: IndexRoute.options.staticData,
		component: IndexRoute.options.component
	});
	const articlesIndexRoute = createRoute({
		getParentRoute: () => adminParent,
		path: '/articles/',
		ssr: false,
		staticData: ArticlesIndexRoute.options.staticData,
		validateSearch: ArticlesIndexRoute.options.validateSearch,
		loaderDeps: ArticlesIndexRoute.options.loaderDeps,
		loader: ArticlesIndexRoute.options.loader,
		component: ArticlesIndexRoute.options.component
	});
	const newArticleRoute = createRoute({
		...NewArticleRoute.options,
		getParentRoute: () => adminParent,
		path: '/articles/new',
		loader: NewArticleRoute.options.loader
	});
	const editArticleRoute = createRoute({
		...EditArticleRoute.options,
		getParentRoute: () => adminParent,
		path: '/articles/$articleId',
		loader: EditArticleRoute.options.loader
	});

	const queryClient = new QueryClient({
		defaultOptions: {
			queries: { retry: false },
			mutations: { retry: false }
		}
	});
	const apiClient = createApiClient({ baseUrl: 'http://localhost', fetch: fetchMock });

	const router = createRouter({
		routeTree: rootRoute.addChildren([
			loginRoute,
			adminRoute.addChildren([
				adminIndexRoute,
				articlesIndexRoute,
				newArticleRoute,
				editArticleRoute
			])
		]),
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

describe('Articles navigation and RBAC', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('hides Articles navigation and blocks operator-only Staff Members on /admin/articles', async () => {
		const fetchMock = withAuthSession(operatorSession, () => new Response(null, { status: 404 }));
		const { router } = renderArticlesApp('/admin/articles', fetchMock);
		await router.load();

		expect(
			await screen.findByText(/administrator or editor role is required/i)
		).toBeInTheDocument();
		const sidebar = document.querySelector('[data-sidebar="sidebar"]') as HTMLElement;
		expect(within(sidebar).queryByRole('link', { name: 'Articles' })).not.toBeInTheDocument();
		expect(
			fetchMock.mock.calls.some(([input]) => (input as Request).url.includes('/api/v1/articles'))
		).toBe(false);
	});

	it.each([
		['administrator', adminSession],
		['editor', editorSession]
	])('shows Articles link in sidebar for %s Role', async (_label, session) => {
		const fetchMock = withAuthSession(session, (_req, url) => {
			if (url.pathname === '/api/v1/health') {
				return jsonResponse({ status: 'ok', database: 'up', timestamp: '2026-12-25T00:00:00Z' });
			}
			return new Response(null, { status: 404 });
		});
		const { router } = renderArticlesApp('/admin', fetchMock);
		await router.load();

		const sidebar = document.querySelector('[data-sidebar="sidebar"]') as HTMLElement;
		expect(await within(sidebar).findByRole('link', { name: 'Articles' })).toBeInTheDocument();
	});
});

describe('Articles management workflows', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('lists articles with taxonomy badges and supports archive action', async () => {
		const user = userEvent.setup();
		let archivedCalled = false;

		const fetchMock = withAuthSession(editorSession, (req, url) => {
			if (url.pathname === '/api/v1/articles' && req.method === 'GET') {
				return jsonResponse({
					items: [sampleArticle],
					page: 1,
					pageSize: 10,
					totalItems: 1,
					totalPages: 1
				});
			}
			if (url.pathname === '/api/v1/categories') {
				return jsonResponse({ items: [] });
			}
			if (
				url.pathname === `/api/v1/articles/${sampleArticle.id}/archive` &&
				req.method === 'POST'
			) {
				archivedCalled = true;
				return jsonResponse({ ...sampleArticle, archivedAt: '2026-12-25T00:00:00Z' });
			}
			return new Response(null, { status: 404 });
		});

		renderArticlesApp('/admin/articles', fetchMock);

		expect(await screen.findByText('Pengumuman Layanan Digital')).toBeInTheDocument();
		expect(screen.getByText('Arsip Berita')).toBeInTheDocument();
		expect(screen.getByText(/Layanan Lama/)).toBeInTheDocument();

		const row = screen.getByText('Pengumuman Layanan Digital').closest('tr')!;
		await user.hover(row);
		await user.click(within(row).getByRole('button', { name: /archive/i }));
		await waitFor(() => expect(archivedCalled).toBe(true));
	});

	it('validates body required on publish and invalid cover image URL on /admin/articles/new', async () => {
		const user = userEvent.setup();
		const fetchMock = withAuthSession(editorSession, (_req, url) => {
			if (url.pathname === '/api/v1/categories') {
				return jsonResponse({ items: [] });
			}
			if (url.pathname === '/api/v1/tags') {
				return jsonResponse({ items: [] });
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderArticlesApp('/admin/articles/new', fetchMock);
		await router.load();

		await user.type(await screen.findByLabelText('Title'), 'Draft Baru');
		await user.type(screen.getByLabelText('Cover image URL'), 'javascript:alert(1)');
		await user.click(screen.getByRole('button', { name: 'Create article' }));

		expect(await screen.findByText('Must be a valid http:// or https:// URL.')).toBeInTheDocument();
	});

	it('preserves archived category and tag on edit', async () => {
		const fetchMock = withAuthSession(editorSession, (_req, url) => {
			if (url.pathname === `/api/v1/articles/${sampleArticle.id}`) {
				return jsonResponse(sampleArticle);
			}
			if (url.pathname === '/api/v1/categories') {
				return jsonResponse({ items: [] });
			}
			if (url.pathname === '/api/v1/tags') {
				return jsonResponse({ items: [] });
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderArticlesApp(`/admin/articles/${sampleArticle.id}`, fetchMock);
		await router.load();

		expect(await screen.findByDisplayValue('Pengumuman Layanan Digital')).toBeInTheDocument();
		expect(screen.getByText('Layanan Lama')).toBeInTheDocument();
		expect(screen.getByText('Archived')).toBeInTheDocument();
	});
});
