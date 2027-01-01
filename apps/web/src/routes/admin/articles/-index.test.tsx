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
import type { RouterContext } from '../../__root';
import { Route as AdminRoute } from '../../admin';
import { Route as EditArticleRoute } from './$articleId';
import { Route as ArticlesIndexRoute } from './index';
import { Route as NewArticleRoute } from './new';
import { Route as IndexRoute } from '../index';
import { Route as LoginRoute } from '../../login';
import {
	adminSession,
	editorSession,
	jsonResponse,
	operatorSession,
	withAuthSession
} from '../../-taxonomy-test-utils';

const sampleArticle: PortalArticle = {
	id: '22222222-bbbb-2222-bbbb-222222222222',
	title: 'Pengumuman Layanan Digital',
	slug: 'pengumuman-layanan-digital',
	excerpt: 'Pembaruan portal layanan publik.',
	coverImageUrl: 'https://example.go.id/images/cover.jpg',
	featured: false,
	blocks: [
		{ id: 'b-sample-1', type: 'text', content: '<p>Isi lengkap pengumuman layanan publik.</p>' }
	],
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

	it('validates blocks required on publish and invalid cover image URL on /admin/articles/new', async () => {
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
		await user.click(screen.getByLabelText('Status'));
		await user.click(await screen.findByRole('option', { name: 'Published' }));
		await user.click(screen.getByRole('button', { name: 'Create article' }));

		expect(
			await screen.findByText('Must be a valid http://, https://, or /uploads/ URL.')
		).toBeInTheDocument();
		expect(
			await screen.findByText('At least one article block is required when publishing an article.')
		).toBeInTheDocument();
	});

	it('creates a new article and navigates on save', async () => {
		const user = userEvent.setup();
		let createPayload: Record<string, unknown> | null = null;
		const createdArticle: PortalArticle = {
			...sampleArticle,
			id: '33333333-cccc-3333-cccc-333333333333',
			title: 'Artikel Baru',
			slug: 'artikel-baru',
			categoryId: null,
			category: undefined,
			tags: [],
			status: 'draft',
			publishedAt: null
		};

		const fetchMock = withAuthSession(editorSession, async (req, url) => {
			if (url.pathname === '/api/v1/categories') return jsonResponse({ items: [] });
			if (url.pathname === '/api/v1/tags') return jsonResponse({ items: [] });
			if (url.pathname === '/api/v1/articles' && req.method === 'POST') {
				createPayload = (await req.json()) as Record<string, unknown>;
				return jsonResponse(createdArticle, 201);
			}
			if (url.pathname === `/api/v1/articles/${createdArticle.id}` && req.method === 'GET') {
				return jsonResponse(createdArticle);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderArticlesApp('/admin/articles/new', fetchMock);
		await router.load();

		await user.type(await screen.findByLabelText('Title'), 'Artikel Baru');
		await user.click(screen.getByRole('button', { name: 'Add block' }));
		await user.click(screen.getByRole('button', { name: 'Text' }));
		const contentEditor = screen.getByRole('textbox', { name: 'Content' });
		await user.click(contentEditor);
		await user.paste('Isi artikel baru.');
		await user.click(screen.getByRole('button', { name: 'Create article' }));

		await waitFor(() => expect(createPayload).not.toBeNull());
		expect(createPayload).toMatchObject({
			title: 'Artikel Baru',
			status: 'draft',
			blocks: [
				expect.objectContaining({
					type: 'text',
					content: '<p>Isi artikel baru.</p>'
				})
			]
		});
	});

	it('shows server error message when create fails', async () => {
		const user = userEvent.setup();
		const fetchMock = withAuthSession(editorSession, (req, url) => {
			if (url.pathname === '/api/v1/categories') return jsonResponse({ items: [] });
			if (url.pathname === '/api/v1/tags') return jsonResponse({ items: [] });
			if (url.pathname === '/api/v1/articles' && req.method === 'POST') {
				return jsonResponse(
					{
						type: 'https://example.com/conflict',
						title: 'Conflict',
						status: 409,
						detail: 'An article with this slug already exists.'
					},
					409
				);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderArticlesApp('/admin/articles/new', fetchMock);
		await router.load();

		await user.type(await screen.findByLabelText('Title'), 'Duplicate Title');
		await user.click(screen.getByRole('button', { name: 'Create article' }));

		expect(
			await screen.findByText('An article with this slug already exists.')
		).toBeInTheDocument();
	});

	it('preserves archived category and tag when submitting an edit', async () => {
		const user = userEvent.setup();
		let patchPayload: Record<string, unknown> | null = null;

		const fetchMock = withAuthSession(editorSession, async (req, url) => {
			if (url.pathname === `/api/v1/articles/${sampleArticle.id}` && req.method === 'GET') {
				return jsonResponse(sampleArticle);
			}
			if (url.pathname === `/api/v1/articles/${sampleArticle.id}` && req.method === 'PATCH') {
				patchPayload = (await req.json()) as Record<string, unknown>;
				return jsonResponse({ ...sampleArticle, title: 'Pengumuman Layanan Digital v2' });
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

		const titleInput = await screen.findByDisplayValue('Pengumuman Layanan Digital');
		expect(screen.getByText('Layanan Lama')).toBeInTheDocument();
		expect(screen.getByText('Archived')).toBeInTheDocument();

		await user.clear(titleInput);
		await user.type(titleInput, 'Pengumuman Layanan Digital v2');
		await user.click(screen.getByRole('button', { name: 'Save changes' }));

		await waitFor(() => expect(patchPayload).not.toBeNull());
		expect(patchPayload).toMatchObject({
			title: 'Pengumuman Layanan Digital v2',
			categoryId: 'cat-archived-id',
			tagIds: ['tag-archived-id']
		});
	});

	it('blocks publishing an article with no blocks on the client', async () => {
		const user = userEvent.setup();
		let patchCalled = false;
		const draftEmptyArticle = {
			...sampleArticle,
			status: 'draft',
			publishedAt: null,
			blocks: []
		};

		const fetchMock = withAuthSession(editorSession, async (req, url) => {
			if (url.pathname === `/api/v1/articles/${draftEmptyArticle.id}` && req.method === 'GET') {
				return jsonResponse(draftEmptyArticle);
			}
			if (url.pathname === `/api/v1/articles/${draftEmptyArticle.id}` && req.method === 'PATCH') {
				patchCalled = true;
				return jsonResponse(draftEmptyArticle);
			}
			if (url.pathname === '/api/v1/categories') return jsonResponse({ items: [] });
			if (url.pathname === '/api/v1/tags') return jsonResponse({ items: [] });
			return new Response(null, { status: 404 });
		});

		const { router } = renderArticlesApp(`/admin/articles/${draftEmptyArticle.id}`, fetchMock);
		await router.load();

		await screen.findByDisplayValue('Pengumuman Layanan Digital');
		await user.click(screen.getByRole('button', { name: 'Publish' }));

		expect(
			await screen.findByText('At least one article block is required when publishing an article.')
		).toBeInTheDocument();
		expect(patchCalled).toBe(false);
	});

	it('disables the rich text editor while submitting', async () => {
		const user = userEvent.setup();
		let resolvePost!: (res: Response) => void;
		const pendingPost = new Promise<Response>((resolve) => {
			resolvePost = resolve;
		});

		const fetchMock = withAuthSession(editorSession, (req, url) => {
			if (url.pathname === '/api/v1/categories') return jsonResponse({ items: [] });
			if (url.pathname === '/api/v1/tags') return jsonResponse({ items: [] });
			if (url.pathname === '/api/v1/articles' && req.method === 'POST') {
				return pendingPost;
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderArticlesApp('/admin/articles/new', fetchMock);
		await router.load();

		await user.type(await screen.findByLabelText('Title'), 'Pending Article');
		await user.click(screen.getByRole('button', { name: 'Add block' }));
		await user.click(screen.getByRole('button', { name: 'Text' }));
		await user.click(screen.getByRole('button', { name: 'Create article' }));

		const contentEditor = screen.getByRole('textbox', { name: 'Content' });
		await waitFor(() => expect(contentEditor).toHaveAttribute('contenteditable', 'false'));

		resolvePost(
			jsonResponse(
				{
					...sampleArticle,
					id: 'pending-article-id',
					title: 'Pending Article',
					status: 'draft',
					publishedAt: null
				},
				201
			)
		);
	});

	it('supports search, status, category, archived filters and pagination on /admin/articles', async () => {
		const requestedUrls: URL[] = [];
		const fetchMock = withAuthSession(editorSession, (req, url) => {
			if (url.pathname === '/api/v1/articles' && req.method === 'GET') {
				requestedUrls.push(url);
				return jsonResponse({
					items: [sampleArticle],
					page: Number(url.searchParams.get('page') ?? '1'),
					pageSize: Number(url.searchParams.get('pageSize') ?? '10'),
					totalItems: 12,
					totalPages: 2
				});
			}
			if (url.pathname === '/api/v1/categories') {
				return jsonResponse({
					items: [
						{
							id: 'cat-berita',
							contentType: 'article',
							name: 'Berita',
							slug: 'berita',
							status: 'active',
							usageCount: 1,
							createdAt: '2026-12-01T00:00:00Z',
							updatedAt: '2026-12-01T00:00:00Z'
						}
					]
				});
			}
			return new Response(null, { status: 404 });
		});

		renderArticlesApp(
			'/admin/articles?search=layanan&status=published&categoryId=cat-berita&archived=true&page=2&pageSize=10',
			fetchMock
		);

		expect(await screen.findByText('Pengumuman Layanan Digital')).toBeInTheDocument();
		await waitFor(() => {
			const match = requestedUrls.find(
				(u) =>
					u.searchParams.get('search') === 'layanan' &&
					u.searchParams.get('status') === 'published' &&
					u.searchParams.get('categoryId') === 'cat-berita' &&
					u.searchParams.get('archived') === 'true' &&
					u.searchParams.get('page') === '2' &&
					u.searchParams.get('pageSize') === '10'
			);
			expect(match).toBeDefined();
		});
	});

	it('supports restoring an archived article from /admin/articles', async () => {
		const user = userEvent.setup();
		let restoreCalled = false;
		const archivedArticle: PortalArticle = {
			...sampleArticle,
			archivedAt: '2026-12-25T00:00:00Z'
		};

		const fetchMock = withAuthSession(editorSession, (req, url) => {
			if (url.pathname === '/api/v1/articles' && req.method === 'GET') {
				return jsonResponse({
					items: [archivedArticle],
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
				url.pathname === `/api/v1/articles/${archivedArticle.id}/restore` &&
				req.method === 'POST'
			) {
				restoreCalled = true;
				return jsonResponse({ ...archivedArticle, archivedAt: null });
			}
			return new Response(null, { status: 404 });
		});

		renderArticlesApp('/admin/articles?archived=true', fetchMock);

		const row = (await screen.findByText('Pengumuman Layanan Digital')).closest('tr')!;
		await user.hover(row);
		await user.click(within(row).getByRole('button', { name: /restore/i }));
		await waitFor(() => expect(restoreCalled).toBe(true));
	});
});
