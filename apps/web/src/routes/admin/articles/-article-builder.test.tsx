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
import { Route as NewArticleRoute } from './new';
import { Route as LoginRoute } from '../../login';
import { editorSession, jsonResponse, withAuthSession } from '../../-taxonomy-test-utils';

const baseArticle: PortalArticle = {
	id: '44444444-dddd-4444-dddd-444444444444',
	title: 'Laporan Layanan 2026',
	slug: 'laporan-layanan-2026',
	excerpt: 'Ringkasan layanan tahunan.',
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

		expect(screen.getByRole('button', { name: /^Image$/i })).toBeEnabled();
		expect(screen.getByRole('button', { name: /Video/i })).toBeEnabled();
		expect(screen.getByRole('button', { name: /^Table$/i })).toBeEnabled();
		expect(screen.getByRole('button', { name: /Event/i })).toBeEnabled();

		await user.click(screen.getByRole('button', { name: 'Text' }));
		await user.type(screen.getByLabelText('Index label'), '01');
		await user.type(screen.getByLabelText('Heading'), 'Pendahuluan');
		const contentEditor = screen.getByRole('textbox', { name: 'Content' });
		await user.click(contentEditor);
		await user.paste('Paragraf pembuka artikel.');

		await user.click(screen.getByRole('button', { name: 'Quote' }));
		const quoteEditor = screen.getByRole('textbox', { name: 'Quote text' });
		await user.click(quoteEditor);
		await user.paste('Layanan publik harus transparan.');
		await user.type(screen.getByLabelText('Speaker'), 'Gubernur Sulawesi Tengah');
		await user.type(screen.getByLabelText('Role'), 'Gubernur');
		await user.type(screen.getByLabelText('Institution'), 'Pemprov Sulteng');

		const moveUpButtons = screen.getAllByRole('button', { name: 'Move block up' });
		await user.click(moveUpButtons[1]!);

		await user.click(screen.getByRole('button', { name: 'Callout' }));
		await user.type(screen.getByLabelText('Eyebrow'), 'Informasi');
		await user.type(screen.getByLabelText('Callout title'), 'Jadwal Layanan');
		const calloutBodyEditor = screen.getByRole('textbox', { name: 'Callout body' });
		await user.click(calloutBodyEditor);
		await user.paste('Senin sampai Jumat.');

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
			quote: '<p>Layanan publik harus transparan.</p>',
			speaker: 'Gubernur Sulawesi Tengah',
			role: 'Gubernur',
			institution: 'Pemprov Sulteng'
		});
		expect(blocks[1]).toMatchObject({
			type: 'text',
			indexLabel: '01',
			heading: 'Pendahuluan',
			content: '<p>Paragraf pembuka artikel.</p>'
		});
		expect(blocks[2]).toMatchObject({
			type: 'callout',
			tone: 'info',
			eyebrow: 'Informasi',
			title: 'Jadwal Layanan',
			body: '<p>Senin sampai Jumat.</p>'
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
					content: '<p>Isi paragraf awal.</p>'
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
		expect(screen.getByRole('textbox', { name: 'Content' })).toHaveTextContent(
			'Isi paragraf awal.'
		);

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
			content: '<p>Isi paragraf awal.</p>'
		});
	});

	it('composes image, image-grid, and image-carousel blocks and serializes them on save', async () => {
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

		await user.type(await screen.findByLabelText('Title'), 'Artikel Galeri Media');

		// Image block
		await user.click(screen.getByRole('button', { name: /^Image$/i }));
		await user.type(screen.getByLabelText('Image URL'), 'https://example.go.id/images/utama.jpg');
		await user.type(screen.getByLabelText('Image alt text'), 'Foto gedung utama');
		await user.type(screen.getByLabelText('Figure label'), 'Gambar 1');
		await user.type(screen.getByLabelText('Image caption'), 'Tampak depan gedung');
		await user.type(screen.getByLabelText('Image credit'), 'Humas Pemprov');
		await user.click(screen.getByRole('switch', { name: 'Hide text overlay/caption' }));

		// Image Grid block
		await user.click(screen.getByRole('button', { name: 'Image Grid' }));
		await user.type(screen.getByLabelText('Grid title'), 'Dokumentasi Rapat');
		await user.type(screen.getByLabelText('Grid subtitle'), 'Palu, 2026');
		await user.type(screen.getByLabelText('Grid caption'), 'Rangkaian koordinasi OPD.');
		await user.type(
			screen.getByLabelText('Grid image 1 URL'),
			'https://example.go.id/images/g1.jpg'
		);
		await user.type(screen.getByLabelText('Grid image 1 alt'), 'Peserta rapat');
		await user.click(screen.getByRole('button', { name: 'Add grid image' }));
		await user.type(
			screen.getByLabelText('Grid image 2 URL'),
			'https://example.go.id/images/g2.jpg'
		);
		await user.type(screen.getByLabelText('Grid image 2 alt'), 'Pimpinan rapat');

		// Image Carousel block
		await user.click(screen.getByRole('button', { name: 'Image Carousel' }));
		await user.type(screen.getByLabelText('Carousel title'), 'Sorotan Lapangan');
		await user.type(screen.getByLabelText('Carousel subtitle'), 'Kunjungan kerja');
		await user.type(screen.getByLabelText('Slide 1 URL'), 'https://example.go.id/images/s1.jpg');
		await user.type(screen.getByLabelText('Slide 1 alt'), 'Tinjauan lapangan');

		await user.click(screen.getByRole('button', { name: 'Create article' }));
		await waitFor(() => expect(createPayload).not.toBeNull());

		const blocks = (createPayload as unknown as { blocks: Array<Record<string, unknown>> }).blocks;
		expect(blocks).toHaveLength(3);
		expect(blocks[0]).toMatchObject({
			type: 'image',
			hideText: true,
			image: {
				src: 'https://example.go.id/images/utama.jpg',
				alt: 'Foto gedung utama',
				figureLabel: 'Gambar 1',
				caption: 'Tampak depan gedung',
				credit: 'Humas Pemprov',
				orientation: 'landscape'
			}
		});
		expect(blocks[1]).toMatchObject({
			type: 'image-grid',
			title: 'Dokumentasi Rapat',
			subtitle: 'Palu, 2026',
			caption: 'Rangkaian koordinasi OPD.',
			items: [
				{ src: 'https://example.go.id/images/g1.jpg', alt: 'Peserta rapat' },
				{ src: 'https://example.go.id/images/g2.jpg', alt: 'Pimpinan rapat' }
			]
		});
		expect(blocks[2]).toMatchObject({
			type: 'image-carousel',
			title: 'Sorotan Lapangan',
			subtitle: 'Kunjungan kerja',
			slides: [{ src: 'https://example.go.id/images/s1.jpg', alt: 'Tinjauan lapangan' }]
		});
	});

	it('composes a video block with source type, poster, chapters, and transcript', async () => {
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

		await user.type(await screen.findByLabelText('Title'), 'Artikel Video');
		await user.click(screen.getByRole('button', { name: 'Video' }));

		await user.type(screen.getByLabelText('Video title'), 'Dokumentasi Peluncuran Portal');
		await user.type(screen.getByLabelText('Video caption'), 'Sambutan gubernur dan demo fitur.');
		await user.type(
			screen.getByLabelText('Video URL'),
			'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
		);
		await user.type(screen.getByLabelText('Poster URL'), 'https://example.go.id/images/poster.jpg');
		await user.type(screen.getByLabelText('Poster alt text'), 'Cuplikan video peluncuran');
		await user.type(screen.getByLabelText('Duration label'), '03:45');
		await user.type(screen.getByLabelText('Video credit'), 'Diskominfo Sulteng');

		await user.click(screen.getByRole('button', { name: 'Add chapter' }));
		await user.type(screen.getByLabelText('Chapter 1 time'), '00:00');
		await user.type(screen.getByLabelText('Chapter 1 title'), 'Pembukaan');

		const transcriptEditor = screen.getByRole('textbox', { name: 'Transcript' });
		await user.click(transcriptEditor);
		await user.paste('Transkrip singkat video peluncuran.');

		await user.click(screen.getByRole('button', { name: 'Create article' }));
		await waitFor(() => expect(createPayload).not.toBeNull());

		const blocks = (createPayload as unknown as { blocks: Array<Record<string, unknown>> }).blocks;
		expect(blocks).toHaveLength(1);
		expect(blocks[0]).toMatchObject({
			type: 'video',
			sourceType: 'youtube',
			orientation: 'landscape',
			title: 'Dokumentasi Peluncuran Portal',
			caption: 'Sambutan gubernur dan demo fitur.',
			url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
			poster: 'https://example.go.id/images/poster.jpg',
			posterAlt: 'Cuplikan video peluncuran',
			durationLabel: '03:45',
			credit: 'Diskominfo Sulteng',
			chapters: [{ timeLabel: '00:00', title: 'Pembukaan' }],
			transcript: '<p>Transkrip singkat video peluncuran.</p>'
		});
	});

	it('composes a file block with attachment metadata and document URL upload', async () => {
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

		await user.type(await screen.findByLabelText('Title'), 'Artikel Berkas');
		await user.click(screen.getByRole('button', { name: 'File' }));

		await user.type(screen.getByLabelText('File section title'), 'Lampiran Resmi');
		await user.type(screen.getByLabelText('File 1 code'), 'SK-01/2026');
		await user.type(screen.getByLabelText('File 1 title'), 'Surat Keputusan Gubernur');
		await user.type(screen.getByLabelText('File 1 size label'), '2.4 MB');
		await user.type(screen.getByLabelText('File 1 updated date'), '2026-12-01');
		await user.type(screen.getByLabelText('File 1 unit'), 'Biro Hukum');
		await user.type(screen.getByLabelText('File 1 filename'), 'sk-gubernur-2026.pdf');
		await user.type(
			screen.getByLabelText('File 1 document URL'),
			'https://example.go.id/docs/sk-gubernur-2026.pdf'
		);
		await user.type(screen.getByLabelText('File 1 summary'), 'Dokumen keputusan tahun 2026.');

		await user.click(screen.getByRole('button', { name: 'Create article' }));
		await waitFor(() => expect(createPayload).not.toBeNull());

		const blocks = (createPayload as unknown as { blocks: Array<Record<string, unknown>> }).blocks;
		expect(blocks).toHaveLength(1);
		expect(blocks[0]).toMatchObject({
			type: 'file',
			title: 'Lampiran Resmi',
			files: [
				{
					code: 'SK-01/2026',
					title: 'Surat Keputusan Gubernur',
					format: 'PDF',
					sizeLabel: '2.4 MB',
					updatedAt: '2026-12-01',
					unit: 'Biro Hukum',
					downloadFilename: 'sk-gubernur-2026.pdf',
					downloadUrl: 'https://example.go.id/docs/sk-gubernur-2026.pdf',
					summary: 'Dokumen keputusan tahun 2026.'
				}
			]
		});
	});

	it('composes a table block with columns, rows, footer row, source note, and CSV name', async () => {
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

		await user.type(await screen.findByLabelText('Title'), 'Artikel Tabel Data');
		await user.click(screen.getByRole('button', { name: 'Table' }));

		await user.type(screen.getByLabelText('Table title'), 'Realisasi Anggaran 2026');
		await user.type(screen.getByLabelText('Source note'), 'Sumber: BPKAD Sulteng');
		await user.type(screen.getByLabelText('CSV export filename'), 'realisasi-2026.csv');

		await user.clear(screen.getByLabelText('Column 1 key'));
		await user.type(screen.getByLabelText('Column 1 key'), 'kabupaten');
		await user.clear(screen.getByLabelText('Column 1 label'));
		await user.type(screen.getByLabelText('Column 1 label'), 'Kabupaten');

		await user.click(screen.getByRole('button', { name: 'Add column' }));
		await user.clear(screen.getByLabelText('Column 2 key'));
		await user.type(screen.getByLabelText('Column 2 key'), 'nilai');
		await user.clear(screen.getByLabelText('Column 2 label'));
		await user.type(screen.getByLabelText('Column 2 label'), 'Nilai');
		await user.click(screen.getByRole('switch', { name: 'Column 2 numeric' }));

		await user.type(screen.getByLabelText('Row 1 Kabupaten'), 'Kota Palu');
		await user.type(screen.getByLabelText('Row 1 Nilai'), '1200');

		await user.click(screen.getByRole('switch', { name: 'Include footer row' }));
		await user.type(screen.getByLabelText('Footer Kabupaten'), 'Total');
		await user.type(screen.getByLabelText('Footer Nilai'), '1200');

		await user.click(screen.getByRole('button', { name: 'Create article' }));
		await waitFor(() => expect(createPayload).not.toBeNull());

		const blocks = (createPayload as unknown as { blocks: Array<Record<string, unknown>> }).blocks;
		expect(blocks).toHaveLength(1);
		expect(blocks[0]).toMatchObject({
			type: 'table',
			title: 'Realisasi Anggaran 2026',
			sourceNote: 'Sumber: BPKAD Sulteng',
			downloadableCsvName: 'realisasi-2026.csv',
			columns: [
				{ key: 'kabupaten', label: 'Kabupaten', align: 'left' },
				{ key: 'nilai', label: 'Nilai', align: 'left', numeric: true }
			],
			rows: [{ kabupaten: 'Kota Palu', nilai: '1200' }],
			footerRow: { kabupaten: 'Total', nilai: '1200' }
		});
	});

	it('composes an event block by searching and selecting live events and choosing layout', async () => {
		const user = userEvent.setup();
		let createPayload: Record<string, unknown> | null = null;
		const eventItems = [
			{
				id: 'evt-1111',
				title: 'Musrenbang Provinsi 2026',
				slug: 'musrenbang-provinsi-2026',
				status: 'published',
				startsAt: '2026-12-28T01:00:00Z',
				endsAt: null,
				isAllDay: false,
				timezone: 'Asia/Makassar',
				attendanceMode: 'in_person',
				venueName: 'Gedung Pogombo',
				tags: []
			},
			{
				id: 'evt-2222',
				title: 'Forum SPBE Sulawesi Tengah',
				slug: 'forum-spbe-sulawesi-tengah',
				status: 'draft',
				startsAt: '2026-12-30T01:00:00Z',
				endsAt: null,
				isAllDay: false,
				timezone: 'Asia/Makassar',
				attendanceMode: 'hybrid',
				venueName: 'Aula Diskominfo',
				tags: []
			}
		];

		const fetchMock = withAuthSession(editorSession, async (req, url) => {
			if (url.pathname === '/api/v1/categories') return jsonResponse({ items: [] });
			if (url.pathname === '/api/v1/tags') return jsonResponse({ items: [] });
			if (url.pathname === '/api/v1/events' && req.method === 'GET') {
				const q = (url.searchParams.get('search') ?? '').toLowerCase();
				const filtered = q
					? eventItems.filter((item) => item.title.toLowerCase().includes(q))
					: eventItems;
				return jsonResponse({
					items: filtered,
					page: 1,
					pageSize: 20,
					total: filtered.length,
					totalPages: 1
				});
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

		await user.type(await screen.findByLabelText('Title'), 'Artikel Agenda Terkait');
		await user.click(screen.getByRole('button', { name: 'Event' }));

		await user.type(screen.getByLabelText('Event section title'), 'Agenda Terkait');
		await user.click(screen.getByLabelText('Event layout'));
		await user.click(await screen.findByRole('option', { name: 'Compact' }));

		const searchInput = screen.getByLabelText('Search events');
		await user.type(searchInput, 'Musrenbang');
		const addBtn = await screen.findByRole('button', { name: /Add Musrenbang Provinsi 2026/i });
		await user.click(addBtn);

		await user.clear(searchInput);
		await user.type(searchInput, 'SPBE');
		expect(
			await screen.findByRole('button', { name: /Add Forum SPBE Sulawesi Tengah/i })
		).toBeInTheDocument();
		expect(screen.getByText('Musrenbang Provinsi 2026')).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Create article' }));
		await waitFor(() => expect(createPayload).not.toBeNull());

		const blocks = (createPayload as unknown as { blocks: Array<Record<string, unknown>> }).blocks;
		expect(blocks).toHaveLength(1);
		expect(blocks[0]).toMatchObject({
			type: 'event',
			title: 'Agenda Terkait',
			layout: 'compact',
			eventIds: ['evt-1111']
		});
	});

	it('toggles the Preview tab to render exact public hero, blocks, TOC, stats, publishing unit, and lightbox from unsaved state', async () => {
		const user = userEvent.setup();

		const fetchMock = withAuthSession(editorSession, async (_req, url) => {
			if (url.pathname === '/api/v1/categories') {
				return jsonResponse({
					items: [{ id: 'cat-1', name: 'Berita', slug: 'berita', contentType: 'article' }]
				});
			}
			if (url.pathname === '/api/v1/tags') return jsonResponse({ items: [] });
			return new Response(null, { status: 404 });
		});

		const { router } = renderArticleEditor('/admin/articles/new', fetchMock);
		await router.load();

		await user.type(await screen.findByLabelText('Title'), 'Pratinjau Artikel Langsung');
		await user.type(screen.getByLabelText('Excerpt'), 'Ringkasan pratinjau tanpa simpan.');
		await user.type(screen.getByLabelText('Publishing unit'), 'Diskominfo Sulteng');
		await user.type(
			screen.getByLabelText('Cover image URL'),
			'https://example.go.id/images/preview-cover.jpg'
		);
		await user.type(screen.getByLabelText('Cover image alt / caption'), 'Foto sampul pratinjau');

		await user.click(screen.getByRole('button', { name: 'Text' }));
		await user.type(screen.getByLabelText('Heading'), 'Latar Belakang');
		const contentEditor = screen.getByRole('textbox', { name: 'Content' });
		await user.click(contentEditor);
		await user.paste('Isi paragraf pratinjau.');

		await user.click(screen.getByRole('button', { name: /^Image$/i }));
		await user.type(
			screen.getByLabelText('Image URL'),
			'https://example.go.id/images/foto-isi.jpg'
		);
		await user.type(screen.getByLabelText('Image alt text'), 'Foto isi artikel');

		await user.click(screen.getByRole('tab', { name: /Preview/i }));

		const previewPanel = await screen.findByTestId('article-preview-panel');
		expect(previewPanel).toBeInTheDocument();
		expect(previewPanel).toHaveAttribute('data-portal-preview', 'true');
		expect(previewPanel).toHaveAttribute('data-preview-preset', 'sm');
		expect(previewPanel).toHaveClass('portal-theme');
		expect(screen.getByRole('button', { name: 'Phone' })).toHaveAttribute('aria-pressed', 'true');
		await user.click(screen.getByRole('button', { name: 'Laptop' }));
		expect(previewPanel).toHaveAttribute('data-preview-preset', 'lg');
		expect(screen.getByRole('button', { name: 'Laptop' })).toHaveAttribute('aria-pressed', 'true');
		expect(screen.getByText('1024px · 100%')).toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: 'Tablet' }));
		expect(previewPanel).toHaveAttribute('data-preview-preset', 'md');
		await user.click(screen.getByRole('button', { name: 'Desktop' }));
		expect(previewPanel).toHaveAttribute('data-preview-preset', 'xl');

		await user.click(screen.getByRole('button', { name: 'Expand preview' }));
		const expandedDialog = await screen.findByRole('dialog');
		expect(expandedDialog).toHaveClass('h-[90vh]', 'w-[90vw]');
		expect(expandedDialog).toHaveAttribute('data-preview-preset', 'xl');
		expect(
			within(expandedDialog).getByRole('heading', { name: 'Pratinjau Artikel Langsung' })
		).toBeInTheDocument();
		await user.click(within(expandedDialog).getByRole('button', { name: 'Phone' }));
		expect(expandedDialog).toHaveAttribute('data-preview-preset', 'sm');
		await user.click(
			within(expandedDialog).getByRole('button', { name: 'Close expanded preview' })
		);
		await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
		expect(previewPanel).toHaveAttribute('data-preview-preset', 'sm');

		const preview = within(previewPanel);
		expect(
			preview.getByRole('heading', { name: 'Pratinjau Artikel Langsung' })
		).toBeInTheDocument();
		expect(preview.getByText('Ringkasan pratinjau tanpa simpan.')).toBeInTheDocument();
		expect(preview.getByText('Isi paragraf pratinjau.')).toBeInTheDocument();
		expect(preview.getByText('Daftar Isi Artikel')).toBeInTheDocument();
		expect(preview.getByText('Diskominfo Sulteng')).toBeInTheDocument();
		expect(preview.getByText('2 Blok')).toBeInTheDocument();
		expect(preview.getByText('1 Foto')).toBeInTheDocument();

		await user.click(preview.getByRole('button', { name: /Perbesar gambar: Foto isi artikel/i }));
		expect(await screen.findByRole('dialog')).toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: 'Tutup Penampil' }));
		await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
	});
});
