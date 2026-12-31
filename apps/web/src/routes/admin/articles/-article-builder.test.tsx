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
import type { PortalArticle } from '@/features/articles';
import { createApiClient } from '@/lib/api/client';
import type { RouterContext } from '../../__root';
import { Route as AdminRoute } from '../../admin';
import { Route as EditArticleRoute } from './$articleId';
import { Route as NewArticleRoute } from './new';
import { Route as LoginRoute } from '../../login';
import { editorSession, jsonResponse, withAuthSession } from '../../-taxonomy-test-utils';

const baseArticle: PortalArticle = {
	id: '44444444-dddd-4444-dddd-444444444444',
	title: 'Laporan Layanan 2026',
	slug: 'laporan-layanan-2026',
	excerpt: 'Ringkasan layanan tahunan.',
	body: '',
	coverImageUrl: null,
	coverImageAlt: null,
	publishingUnit: null,
	featured: false,
	blocks: [],
	categoryId: null,
	tags: [],
	status: 'draft',
	publishedAt: null,
	archivedAt: null,
	createdBy: editorSession.id,
	updatedBy: editorSession.id,
	createdAt: '2026-12-20T00:00:00Z',
	updatedAt: '2026-12-20T00:00:00Z'
};

function renderArticleEditor(initialEntry: string, fetchMock: typeof globalThis.fetch) {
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
			adminRoute.addChildren([newArticleRoute, editArticleRoute])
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

describe('Admin article metadata, uploader, and editorial block builder', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('saves publishing unit, featured flag, and cover image alt/caption when creating a draft', async () => {
		const user = userEvent.setup();
		let createPayload: Record<string, unknown> | null = null;

		const fetchMock = withAuthSession(editorSession, async (req, url) => {
			if (url.pathname === '/api/v1/categories') return jsonResponse({ items: [] });
			if (url.pathname === '/api/v1/tags') return jsonResponse({ items: [] });
			if (url.pathname === '/api/v1/articles' && req.method === 'POST') {
				createPayload = (await req.json()) as Record<string, unknown>;
				return jsonResponse({ ...baseArticle, ...createPayload }, 201);
			}
			if (url.pathname.startsWith('/api/v1/articles/') && req.method === 'GET') {
				return jsonResponse(baseArticle);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderArticleEditor('/admin/articles/new', fetchMock);
		await router.load();

		await user.type(await screen.findByLabelText('Title'), 'Rilis Statistik Daerah');
		await user.type(screen.getByLabelText('Publishing unit'), 'Diskominfo Sulawesi Tengah');
		await user.click(screen.getByRole('switch', { name: 'Featured' }));
		await user.type(
			screen.getByLabelText('Cover image URL'),
			'https://example.go.id/images/stats.webp'
		);
		await user.type(
			screen.getByLabelText('Cover image alt / caption'),
			'Grafik statistik daerah Sulawesi Tengah'
		);
		await user.click(screen.getByRole('button', { name: 'Create article' }));

		await waitFor(() => expect(createPayload).not.toBeNull());
		expect(createPayload).toMatchObject({
			title: 'Rilis Statistik Daerah',
			status: 'draft',
			publishingUnit: 'Diskominfo Sulawesi Tengah',
			featured: true,
			coverImageUrl: 'https://example.go.id/images/stats.webp',
			coverImageAlt: 'Grafik statistik daerah Sulawesi Tengah',
			blocks: []
		});
	});

	it('uploads a cover image via POST /uploads and saves the returned URL', async () => {
		const user = userEvent.setup();
		let uploadCalled = false;
		let uploadedFileName: string | null = null;
		let createPayload: Record<string, unknown> | null = null;

		// Work around Vitest 5.1.2 + jsdom 31.3.0 failing to convert jsdom Blobs inside FormData.
		const BaseRequest = globalThis.Request;
		vi.stubGlobal(
			'Request',
			class CompatRequest extends BaseRequest {
				constructor(input: RequestInfo | URL, init?: RequestInit) {
					if (init?.body instanceof FormData) {
						const file = init.body.get('file');
						if (file instanceof File) {
							uploadedFileName = file.name;
						}
						const rest: RequestInit = { ...init };
						delete rest.body;
						super(input, rest);
						return;
					}
					super(input, init);
				}
			}
		);

		const fetchMock = withAuthSession(editorSession, async (req, url) => {
			if (url.pathname === '/api/v1/categories') return jsonResponse({ items: [] });
			if (url.pathname === '/api/v1/tags') return jsonResponse({ items: [] });
			if (url.pathname === '/api/v1/uploads' && req.method === 'POST') {
				uploadCalled = true;
				return jsonResponse(
					{
						url: '/uploads/550e8400-e29b-41d4-a716-446655440000-cover.png',
						filename: 'cover.png',
						mimeType: 'image/png',
						size: 128
					},
					201
				);
			}
			if (url.pathname === '/api/v1/articles' && req.method === 'POST') {
				createPayload = (await req.json()) as Record<string, unknown>;
				return jsonResponse({ ...baseArticle, ...createPayload }, 201);
			}
			if (url.pathname.startsWith('/api/v1/articles/') && req.method === 'GET') {
				return jsonResponse(baseArticle);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderArticleEditor('/admin/articles/new', fetchMock);
		await router.load();

		await user.type(await screen.findByLabelText('Title'), 'Berita Upload Cover');
		const fileInput = screen.getByLabelText('Upload cover image');
		const file = new File(['fake-png-bytes'], 'cover.png', { type: 'image/png' });
		await user.upload(fileInput, file);

		await waitFor(() => {
			expect(uploadCalled).toBe(true);
		});
		expect(uploadedFileName).toBe('cover.png');
		expect(screen.getByLabelText('Cover image URL')).toHaveValue(
			'/uploads/550e8400-e29b-41d4-a716-446655440000-cover.png'
		);

		await user.click(screen.getByRole('button', { name: 'Create article' }));
		await waitFor(() => expect(createPayload).not.toBeNull());
		expect(createPayload).toMatchObject({
			title: 'Berita Upload Cover',
			coverImageUrl: '/uploads/550e8400-e29b-41d4-a716-446655440000-cover.png'
		});
	});

	it('rejects unsupported cover image file types client-side before calling /uploads', async () => {
		const user = userEvent.setup({ applyAccept: false });
		let uploadCalled = false;

		const fetchMock = withAuthSession(editorSession, async (req, url) => {
			if (url.pathname === '/api/v1/categories') return jsonResponse({ items: [] });
			if (url.pathname === '/api/v1/tags') return jsonResponse({ items: [] });
			if (url.pathname === '/api/v1/uploads' && req.method === 'POST') {
				uploadCalled = true;
				return jsonResponse({ url: '/uploads/bad.exe' }, 201);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderArticleEditor('/admin/articles/new', fetchMock);
		await router.load();

		await screen.findByLabelText('Title');
		const fileInput = screen.getByLabelText('Upload cover image');
		const badFile = new File(['not-an-image'], 'document.pdf', { type: 'application/pdf' });
		await user.upload(fileInput, badFile);

		expect(await screen.findByRole('alert')).toHaveTextContent(
			'Only JPEG, PNG, or WebP images are allowed.'
		);
		expect(uploadCalled).toBe(false);
	});

	it('adds, edits, reorders, duplicates, and deletes editorial blocks and serializes them on save', async () => {
		const user = userEvent.setup();
		let createPayload: Record<string, unknown> | null = null;

		const fetchMock = withAuthSession(editorSession, async (req, url) => {
			if (url.pathname === '/api/v1/categories') return jsonResponse({ items: [] });
			if (url.pathname === '/api/v1/tags') return jsonResponse({ items: [] });
			if (url.pathname === '/api/v1/articles' && req.method === 'POST') {
				createPayload = (await req.json()) as Record<string, unknown>;
				return jsonResponse({ ...baseArticle, ...createPayload }, 201);
			}
			if (url.pathname.startsWith('/api/v1/articles/') && req.method === 'GET') {
				return jsonResponse(baseArticle);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderArticleEditor('/admin/articles/new', fetchMock);
		await router.load();

		await user.type(await screen.findByLabelText('Title'), 'Artikel Blok Editorial');

		expect(screen.getByRole('button', { name: /Image$/i })).toBeDisabled();
		expect(screen.getByRole('button', { name: /Video/i })).toBeDisabled();
		expect(screen.getByRole('button', { name: /Table/i })).toBeDisabled();
		expect(screen.getByRole('button', { name: /Event/i })).toBeDisabled();

		await user.click(screen.getByRole('button', { name: 'Text' }));
		await user.type(screen.getByLabelText('Index label'), '01');
		await user.type(screen.getByLabelText('Heading'), 'Pendahuluan');
		await user.type(screen.getByLabelText('Paragraph 1'), 'Paragraf pembuka artikel.');

		await user.click(screen.getByRole('button', { name: 'Quote' }));
		await user.type(screen.getByLabelText('Quote text'), 'Layanan publik harus transparan.');
		await user.type(screen.getByLabelText('Speaker'), 'Gubernur Sulawesi Tengah');
		await user.type(screen.getByLabelText('Role'), 'Gubernur');
		await user.type(screen.getByLabelText('Institution'), 'Pemprov Sulteng');

		const moveUpButtons = screen.getAllByRole('button', { name: 'Move block up' });
		await user.click(moveUpButtons[1]!);

		await user.click(screen.getByRole('button', { name: 'Callout' }));
		await user.type(screen.getByLabelText('Eyebrow'), 'Informasi');
		await user.type(screen.getByLabelText('Callout title'), 'Jadwal Layanan');
		await user.type(screen.getByLabelText('Callout body'), 'Senin sampai Jumat.');

		const duplicateButtons = screen.getAllByRole('button', { name: 'Duplicate block' });
		await user.click(duplicateButtons[2]!);
		expect(screen.getAllByLabelText('Callout title')).toHaveLength(2);

		const deleteButtons = screen.getAllByRole('button', { name: 'Delete block' });
		await user.click(deleteButtons[3]!);
		expect(screen.getAllByLabelText('Callout title')).toHaveLength(1);

		await user.click(screen.getByRole('button', { name: 'List' }));
		await user.type(screen.getByLabelText('List title'), 'Persyaratan');
		await user.click(screen.getByRole('switch', { name: 'Ordered list' }));
		await user.type(screen.getByLabelText('Item 1 label'), 'KTP');
		await user.type(screen.getByLabelText('Item 1 text'), 'Fotokopi KTP yang masih berlaku.');

		await user.click(screen.getByRole('button', { name: 'Divider' }));
		await user.type(screen.getByLabelText('Divider label'), 'Bagian Kedua');

		await user.click(screen.getByRole('button', { name: 'Create article' }));
		await waitFor(() => expect(createPayload).not.toBeNull());

		const blocks = (createPayload as unknown as { blocks: Array<Record<string, unknown>> }).blocks;
		expect(blocks).toHaveLength(5);
		expect(blocks[0]).toMatchObject({
			type: 'quote',
			quote: 'Layanan publik harus transparan.',
			speaker: 'Gubernur Sulawesi Tengah',
			role: 'Gubernur',
			institution: 'Pemprov Sulteng'
		});
		expect(blocks[1]).toMatchObject({
			type: 'text',
			indexLabel: '01',
			heading: 'Pendahuluan',
			paragraphs: ['Paragraf pembuka artikel.']
		});
		expect(blocks[2]).toMatchObject({
			type: 'callout',
			tone: 'info',
			eyebrow: 'Informasi',
			title: 'Jadwal Layanan',
			body: 'Senin sampai Jumat.'
		});
		expect(blocks[3]).toMatchObject({
			type: 'list',
			title: 'Persyaratan',
			ordered: true,
			items: [{ label: 'KTP', text: 'Fotokopi KTP yang masih berlaku.' }]
		});
		expect(blocks[4]).toMatchObject({
			type: 'divider',
			label: 'Bagian Kedua'
		});
	});

	it('allows saving a draft with incomplete blocks, but validates required block fields on publish', async () => {
		const user = userEvent.setup();
		let createPayload: Record<string, unknown> | null = null;

		const fetchMock = withAuthSession(editorSession, async (req, url) => {
			if (url.pathname === '/api/v1/categories') return jsonResponse({ items: [] });
			if (url.pathname === '/api/v1/tags') return jsonResponse({ items: [] });
			if (url.pathname === '/api/v1/articles' && req.method === 'POST') {
				createPayload = (await req.json()) as Record<string, unknown>;
				return jsonResponse({ ...baseArticle, ...createPayload }, 201);
			}
			if (url.pathname.startsWith('/api/v1/articles/') && req.method === 'GET') {
				return jsonResponse(baseArticle);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderArticleEditor('/admin/articles/new', fetchMock);
		await router.load();

		await user.type(await screen.findByLabelText('Title'), 'Draft Dengan Quote Kosong');
		await user.click(screen.getByRole('button', { name: 'Quote' }));

		await user.click(screen.getByLabelText('Status'));
		await user.click(await screen.findByRole('option', { name: 'Published' }));
		await user.click(screen.getByRole('button', { name: 'Create article' }));

		expect(await screen.findByText(/Quote text is required/i)).toBeInTheDocument();
		expect(createPayload).toBeNull();

		await user.click(screen.getByLabelText('Status'));
		await user.click(await screen.findByRole('option', { name: 'Draft' }));
		await user.click(screen.getByRole('button', { name: 'Create article' }));

		await waitFor(() => expect(createPayload).not.toBeNull());
		expect(createPayload).toMatchObject({
			title: 'Draft Dengan Quote Kosong',
			status: 'draft'
		});
	});

	it('loads existing metadata and blocks on edit, collapses/expands, moves down, and preserves non-editorial blocks on save', async () => {
		const user = userEvent.setup();
		let updatePayload: Record<string, unknown> | null = null;
		const nonEditorialBlock = {
			id: 'img-existing-1',
			type: 'image' as const,
			image: {
				id: 'media-1',
				src: 'https://example.go.id/images/hero.jpg',
				alt: 'Gedung kantor gubernur',
				orientation: 'landscape' as const,
				caption: 'Tampak depan kantor'
			},
			layout: 'standard' as const
		};
		const existingArticle: PortalArticle = {
			...baseArticle,
			title: 'Artikel Edit Eksisting',
			publishingUnit: 'Biro Administrasi',
			featured: true,
			coverImageUrl: '/uploads/existing-cover.webp',
			coverImageAlt: 'Sampul eksisting',
			blocks: [
				{
					id: 'txt-existing-1',
					type: 'text',
					heading: 'Ringkasan Utama',
					headingLevel: 2,
					paragraphs: ['Isi paragraf awal.']
				},
				nonEditorialBlock
			]
		};

		const fetchMock = withAuthSession(editorSession, async (req, url) => {
			if (url.pathname === '/api/v1/categories') return jsonResponse({ items: [] });
			if (url.pathname === '/api/v1/tags') return jsonResponse({ items: [] });
			if (url.pathname === `/api/v1/articles/${existingArticle.id}` && req.method === 'GET') {
				return jsonResponse(existingArticle);
			}
			if (url.pathname === `/api/v1/articles/${existingArticle.id}` && req.method === 'PATCH') {
				updatePayload = (await req.json()) as Record<string, unknown>;
				return jsonResponse({ ...existingArticle, ...updatePayload });
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderArticleEditor(`/admin/articles/${existingArticle.id}`, fetchMock);
		await router.load();

		expect(await screen.findByLabelText('Title')).toHaveValue('Artikel Edit Eksisting');
		expect(screen.getByLabelText('Publishing unit')).toHaveValue('Biro Administrasi');
		expect(screen.getByRole('switch', { name: 'Featured' })).toBeChecked();
		expect(screen.getByLabelText('Cover image URL')).toHaveValue('/uploads/existing-cover.webp');
		expect(screen.getByLabelText('Cover image alt / caption')).toHaveValue('Sampul eksisting');
		expect(screen.getByLabelText('Heading')).toHaveValue('Ringkasan Utama');
		expect(screen.getByLabelText('Paragraph 1')).toHaveValue('Isi paragraf awal.');

		const textTrigger = screen.getByRole('button', { name: /Text.*Ringkasan Utama/i });
		await user.click(textTrigger);
		await waitFor(() => expect(screen.queryByLabelText('Heading')).not.toBeInTheDocument());
		await user.click(textTrigger);
		expect(await screen.findByLabelText('Heading')).toHaveValue('Ringkasan Utama');

		const moveDownButtons = screen.getAllByRole('button', { name: 'Move block down' });
		await user.click(moveDownButtons[0]!);

		await user.click(screen.getByRole('button', { name: 'Save changes' }));
		await waitFor(() => expect(updatePayload).not.toBeNull());

		expect(updatePayload).toMatchObject({
			title: 'Artikel Edit Eksisting',
			publishingUnit: 'Biro Administrasi',
			featured: true,
			coverImageUrl: '/uploads/existing-cover.webp',
			coverImageAlt: 'Sampul eksisting'
		});
		const savedBlocks = (updatePayload as unknown as { blocks: Array<Record<string, unknown>> })
			.blocks;
		expect(savedBlocks).toHaveLength(2);
		expect(savedBlocks[0]).toEqual(nonEditorialBlock);
		expect(savedBlocks[1]).toMatchObject({
			id: 'txt-existing-1',
			type: 'text',
			heading: 'Ringkasan Utama',
			paragraphs: ['Isi paragraf awal.']
		});
	});
});
