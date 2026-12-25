import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
	createMemoryHistory,
	createRootRoute,
	createRoute,
	createRouter,
	Outlet,
	RouterProvider
} from '@tanstack/react-router';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppSidebar } from '@/components/app-sidebar';
import { AppHeader } from '@/components/common/app-shell/app-header';
import { HeaderActionsProvider } from '@/components/common/app-shell/header-actions-context';
import { PageContent } from '@/components/common/app-shell/page-content';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { TooltipProvider } from '@/components/ui/tooltip';
import { canManageTaxonomy, isAdministrator, type StaffMember } from '@/features/auth';
import { CategoryManagementPage, type Category } from '@/features/taxonomy';
import { createApiClient } from '@/lib/api/client';
import { routeTree } from '@/routeTree.gen';

const adminSession: StaffMember = {
	id: '11111111-1111-1111-1111-111111111111',
	email: 'admin@gov.local',
	displayName: 'Grace Hopper',
	roles: ['administrator'],
	mustChangePassword: false,
	tempPasswordExpiresAt: null
};

const operatorSession: StaffMember = {
	id: '22222222-2222-2222-2222-222222222222',
	email: 'operator@gov.local',
	displayName: 'Ada Lovelace',
	roles: ['operator'],
	mustChangePassword: false,
	tempPasswordExpiresAt: null
};

const editorSession: StaffMember = {
	id: '33333333-3333-3333-3333-333333333333',
	email: 'editor@gov.local',
	displayName: 'Margaret Hamilton',
	roles: ['editor'],
	mustChangePassword: false,
	tempPasswordExpiresAt: null
};

function jsonResponse(body: unknown, status = 200) {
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

function renderApp(initialEntry: string, fetchMock: typeof globalThis.fetch) {
	stubMatchMedia();
	const queryClient = new QueryClient({
		defaultOptions: {
			queries: { retry: false },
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

const sampleCategories: Category[] = [
	{
		id: 'aaaa1111-1111-1111-1111-111111111111',
		contentType: 'article',
		name: 'Announcements',
		slug: 'announcements',
		description: 'Official agency announcements.',
		status: 'active',
		usageCount: 4,
		archivedAt: null,
		createdAt: '2026-12-01T10:00:00Z',
		updatedAt: '2026-12-20T09:00:00Z'
	},
	{
		id: 'bbbb2222-2222-2222-2222-222222222222',
		contentType: 'event',
		name: 'Workshops',
		slug: 'workshops',
		description: 'Hands-on public workshops.',
		status: 'archived',
		usageCount: 0,
		archivedAt: '2026-12-15T12:00:00Z',
		createdAt: '2026-11-10T08:00:00Z',
		updatedAt: '2026-12-15T12:00:00Z'
	}
];

function renderCategoriesShell(staffMember: StaffMember, fetchMock: typeof globalThis.fetch) {
	stubMatchMedia();
	const queryClient = new QueryClient({
		defaultOptions: {
			queries: { retry: false },
			mutations: { retry: false }
		}
	});
	const apiClient = createApiClient({ baseUrl: 'http://localhost', fetch: fetchMock });
	const onSessionExpired = vi.fn();

	const rootRoute = createRootRoute({
		component: () => (
			<TooltipProvider>
				<SidebarProvider>
					<AppSidebar
						isAdministrator={isAdministrator(staffMember.roles)}
						canManageTaxonomy={canManageTaxonomy(staffMember.roles)}
					/>
					<SidebarInset className="min-w-0">
						<HeaderActionsProvider>
							<AppHeader />
							<PageContent>
								<Outlet />
							</PageContent>
						</HeaderActionsProvider>
					</SidebarInset>
				</SidebarProvider>
			</TooltipProvider>
		)
	});

	const categoriesRoute = createRoute({
		getParentRoute: () => rootRoute,
		path: '/admin/taxonomy/categories',
		staticData: {
			breadcrumb: 'Categories',
			title: 'Categories',
			description: 'Manage Article and Event Categories, slugs, and archive status.'
		},
		component: () => (
			<CategoryManagementPage
				currentStaff={staffMember}
				client={apiClient}
				onSessionExpired={onSessionExpired}
			/>
		)
	});

	const router = createRouter({
		routeTree: rootRoute.addChildren([categoriesRoute]),
		history: createMemoryHistory({ initialEntries: ['/admin/taxonomy/categories'] })
	});

	render(
		<QueryClientProvider client={queryClient}>
			<RouterProvider router={router} />
		</QueryClientProvider>
	);

	return { router, queryClient, onSessionExpired };
}

describe('Taxonomy navigation and access control', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('hides Taxonomy navigation and blocks editor-only Staff Members on /admin/taxonomy/categories', async () => {
		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			const url = new URL(req.url);
			if (url.pathname === '/api/v1/auth/me') {
				return jsonResponse(editorSession, 200);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderApp('/admin/taxonomy/categories', fetchMock);
		await router.load();

		expect(
			await screen.findByText(/administrator or operator role is required/i)
		).toBeInTheDocument();
		const sidebar = document.querySelector('[data-sidebar="sidebar"]') as HTMLElement;
		expect(sidebar).toBeInTheDocument();
		expect(within(sidebar).queryByText('Taxonomy')).not.toBeInTheDocument();
		expect(
			fetchMock.mock.calls.some(([input]) => (input as Request).url.includes('/api/v1/categories'))
		).toBe(false);
	});

	it.each([
		['administrator', adminSession],
		['operator', operatorSession]
	])(
		'shows collapsible Taxonomy -> Categories link in sidebar for %s Role',
		async (_label, session) => {
			const user = userEvent.setup();
			const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
				const req = input as Request;
				const url = new URL(req.url);
				if (url.pathname === '/api/v1/auth/me') {
					return jsonResponse(session, 200);
				}
				if (url.pathname === '/api/v1/health') {
					return jsonResponse({ status: 'ok', database: 'up' }, 200);
				}
				return new Response(null, { status: 404 });
			});

			renderApp('/admin', fetchMock);

			const taxonomyTrigger = await screen.findByRole('button', { name: 'Taxonomy' });
			await user.click(taxonomyTrigger);
			expect(await screen.findByRole('link', { name: 'Categories' })).toBeInTheDocument();
		}
	);
});

describe('Category list, filters, search, and error states', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('renders Category rows with name, slug, content type, status, usageCount and supports filtering and search', async () => {
		const user = userEvent.setup();
		const requests: URL[] = [];

		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			const url = new URL(req.url);
			if (url.pathname === '/api/v1/categories' && req.method === 'GET') {
				requests.push(url);
				const contentType = url.searchParams.get('contentType');
				const status = url.searchParams.get('status');
				const search = url.searchParams.get('search')?.toLowerCase();
				const filtered = sampleCategories.filter((item) => {
					if (contentType && item.contentType !== contentType) return false;
					if (status && status !== 'all' && item.status !== status) return false;
					if (
						search &&
						!item.name.toLowerCase().includes(search) &&
						!item.slug.toLowerCase().includes(search)
					) {
						return false;
					}
					return true;
				});
				return jsonResponse({ items: filtered });
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderCategoriesShell(operatorSession, fetchMock);
		await router.load();

		const table = await screen.findByRole('table');
		expect(within(table).getByText('Announcements')).toBeInTheDocument();
		expect(within(table).getByText('announcements')).toBeInTheDocument();
		expect(within(table).getByText('Article')).toBeInTheDocument();
		expect(within(table).getByText('Active')).toBeInTheDocument();
		expect(within(table).getByText('4')).toBeInTheDocument();

		expect(within(table).getByText('Workshops')).toBeInTheDocument();
		expect(within(table).getByText('workshops')).toBeInTheDocument();
		expect(within(table).getByText('Event')).toBeInTheDocument();
		expect(within(table).getByText('Archived')).toBeInTheDocument();
		expect(within(table).getByText('0')).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Filter by Content type' }));
		await user.click(await screen.findByRole('menuitem', { name: 'Event' }));
		await waitFor(() => {
			expect(requests.some((u) => u.searchParams.get('contentType') === 'event')).toBe(true);
		});
		expect(screen.queryByText('Announcements')).not.toBeInTheDocument();
		expect(screen.getByText('Workshops')).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Filter by Status' }));
		await user.click(await screen.findByRole('menuitem', { name: 'Active' }));
		await waitFor(() => {
			expect(requests.some((u) => u.searchParams.get('status') === 'active')).toBe(true);
		});
		expect(
			await screen.findByText(/no categories match the current search and filters/i)
		).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: /reset/i }));
		expect(await screen.findByText('Announcements')).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Search' }));
		await user.type(await screen.findByPlaceholderText(/search by name or slug/i), 'work');
		await waitFor(() => {
			expect(requests.some((u) => u.searchParams.get('search') === 'work')).toBe(true);
		});
		expect(await screen.findByText('Workshops')).toBeInTheDocument();
		expect(screen.queryByText('Announcements')).not.toBeInTheDocument();
	});

	it('redirects to /login?redirect=/admin/taxonomy/categories when list returns 401', async () => {
		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			const url = new URL(req.url);
			if (url.pathname === '/api/v1/auth/me') {
				return jsonResponse(operatorSession, 200);
			}
			if (url.pathname === '/api/v1/categories') {
				return jsonResponse(
					{ title: 'Unauthorized', status: 401, detail: 'Session expired.' },
					401
				);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderApp('/admin/taxonomy/categories', fetchMock);
		await router.load();

		await waitFor(() => {
			expect(router.state.location.pathname).toBe('/login');
			expect(router.state.location.search).toEqual({ redirect: '/admin/taxonomy/categories' });
		});
	});

	it('shows error alert on failure and recovers on Retry click', async () => {
		const user = userEvent.setup();
		let shouldFail = true;
		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			const url = new URL(req.url);
			if (url.pathname === '/api/v1/categories') {
				if (shouldFail) {
					return jsonResponse(
						{ title: 'Internal Error', status: 500, detail: 'Taxonomy service unavailable.' },
						500
					);
				}
				return jsonResponse({ items: [sampleCategories[0]] });
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderCategoriesShell(adminSession, fetchMock);
		await router.load();

		expect(await screen.findByText('Taxonomy service unavailable.')).toBeInTheDocument();
		shouldFail = false;
		await user.click(screen.getByRole('button', { name: 'Retry' }));
		const table = await screen.findByRole('table');
		expect(within(table).getByText('Announcements')).toBeInTheDocument();
	});
});

describe('Category create dialog', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('creates a Category, validates required name, surfaces 409 Conflict error, and refreshes list', async () => {
		const user = userEvent.setup();
		const list = [...sampleCategories];
		let conflictRejected = false;
		const postBodies: Array<Record<string, unknown>> = [];

		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			const url = new URL(req.url);
			if (url.pathname === '/api/v1/categories' && req.method === 'GET') {
				return jsonResponse({ items: list });
			}
			if (url.pathname === '/api/v1/categories' && req.method === 'POST') {
				const body = (await req.json()) as Record<string, unknown>;
				postBodies.push(body);
				if (!conflictRejected) {
					conflictRejected = true;
					return jsonResponse(
						{
							title: 'Conflict',
							status: 409,
							detail: 'A Category with this slug already exists for article content.'
						},
						409
					);
				}
				const created: Category = {
					id: 'cccc3333-3333-3333-3333-333333333333',
					contentType: body.contentType as Category['contentType'],
					name: String(body.name),
					slug: String(body.slug ?? 'press-releases'),
					description: body.description ? String(body.description) : null,
					status: 'active',
					usageCount: 0,
					archivedAt: null,
					createdAt: '2026-12-24T12:00:00Z',
					updatedAt: '2026-12-24T12:00:00Z'
				};
				list.unshift(created);
				return jsonResponse(created, 201);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderCategoriesShell(adminSession, fetchMock);
		await router.load();
		expect(await screen.findByText('Announcements')).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Add category' }));
		const dialog = await screen.findByRole('dialog');

		await user.click(within(dialog).getByRole('button', { name: 'Create category' }));
		expect(within(dialog).getByText('Name is required.')).toBeInTheDocument();

		await user.type(within(dialog).getByLabelText('Name'), 'Press Releases');
		await user.type(within(dialog).getByLabelText(/slug/i), 'press-releases');
		await user.type(within(dialog).getByLabelText(/description/i), 'Media statements.');

		await user.click(within(dialog).getByRole('button', { name: 'Create category' }));
		expect(
			await within(dialog).findByText(
				'A Category with this slug already exists for article content.'
			)
		).toBeInTheDocument();
		expect(screen.getByRole('dialog')).toBeInTheDocument();

		await user.click(within(dialog).getByRole('button', { name: 'Create category' }));
		await waitFor(() => {
			expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
		});

		expect(await screen.findByText('Press Releases')).toBeInTheDocument();
		expect(postBodies[1]).toEqual({
			contentType: 'article',
			name: 'Press Releases',
			slug: 'press-releases',
			description: 'Media statements.'
		});
	});
});

describe('Category edit dialog', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('keeps contentType immutable and preserves slug unless explicitly changed', async () => {
		const user = userEvent.setup();
		const list = sampleCategories.map((item) => ({ ...item }));
		const patchBodies: Array<Record<string, unknown>> = [];

		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			const url = new URL(req.url);
			if (url.pathname === '/api/v1/categories' && req.method === 'GET') {
				return jsonResponse({ items: list });
			}
			if (
				url.pathname === `/api/v1/categories/${sampleCategories[0]!.id}` &&
				req.method === 'PATCH'
			) {
				const body = (await req.json()) as Record<string, unknown>;
				patchBodies.push(body);
				const updated: Category = {
					...list[0]!,
					name: typeof body.name === 'string' ? body.name : list[0]!.name,
					slug: typeof body.slug === 'string' ? body.slug : list[0]!.slug
				};
				list[0] = updated;
				return jsonResponse(updated, 200);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderCategoriesShell(operatorSession, fetchMock);
		await router.load();
		const announcementsRow = (await screen.findByText('Announcements')).closest('tr')!;
		await user.click(within(announcementsRow).getByRole('button', { name: 'Edit' }));

		const dialog = await screen.findByRole('dialog');
		expect(within(dialog).getByLabelText('Content type')).toHaveAttribute('data-disabled', '');

		const nameInput = within(dialog).getByLabelText('Name');
		await user.clear(nameInput);
		await user.type(nameInput, 'Official Announcements');
		await user.click(within(dialog).getByRole('button', { name: 'Save changes' }));

		await waitFor(() => {
			expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
		});
		expect(await screen.findByText('Official Announcements')).toBeInTheDocument();
		expect(patchBodies[0]).toEqual({ name: 'Official Announcements' });

		const updatedRow = (await screen.findByText('Official Announcements')).closest('tr')!;
		await user.click(within(updatedRow).getByRole('button', { name: 'Edit' }));
		const slugDialog = await screen.findByRole('dialog');
		const slugInput = within(slugDialog).getByLabelText(/slug/i);
		await user.clear(slugInput);
		await user.type(slugInput, 'official-announcements');
		await user.click(within(slugDialog).getByRole('button', { name: 'Save changes' }));

		await waitFor(() => {
			expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
		});
		expect(await screen.findByText('official-announcements')).toBeInTheDocument();
		expect(patchBodies[1]).toEqual({ slug: 'official-announcements' });
	});
});

describe('Category archive, restore, and delete actions', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('archives an active Category and restores an archived Category', async () => {
		const user = userEvent.setup();
		const list = sampleCategories.map((item) => ({ ...item }));
		const archivedIds: string[] = [];
		const restoredIds: string[] = [];

		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			const url = new URL(req.url);
			if (url.pathname === '/api/v1/categories' && req.method === 'GET') {
				return jsonResponse({ items: list });
			}
			if (
				url.pathname === `/api/v1/categories/${sampleCategories[0]!.id}/archive` &&
				req.method === 'POST'
			) {
				archivedIds.push(sampleCategories[0]!.id);
				list[0] = { ...list[0]!, status: 'archived', archivedAt: '2026-12-25T10:00:00Z' };
				return jsonResponse(list[0], 200);
			}
			if (
				url.pathname === `/api/v1/categories/${sampleCategories[1]!.id}/restore` &&
				req.method === 'POST'
			) {
				restoredIds.push(sampleCategories[1]!.id);
				list[1] = { ...list[1]!, status: 'active', archivedAt: null };
				return jsonResponse(list[1], 200);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderCategoriesShell(adminSession, fetchMock);
		await router.load();

		const announcementsRow = (await screen.findByText('Announcements')).closest('tr')!;
		await user.click(within(announcementsRow).getByRole('button', { name: 'Archive' }));
		const archiveDialog = await screen.findByRole('alertdialog');
		await user.click(within(archiveDialog).getByRole('button', { name: 'Archive' }));
		await waitFor(() => {
			expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
		});
		expect(archivedIds).toEqual([sampleCategories[0]!.id]);
		await waitFor(() => {
			const updatedRow = screen.getByText('Announcements').closest('tr')!;
			expect(within(updatedRow).getByText('Archived')).toBeInTheDocument();
		});

		const workshopsRow = (await screen.findByText('Workshops')).closest('tr')!;
		await user.click(within(workshopsRow).getByRole('button', { name: 'Restore' }));
		const restoreDialog = await screen.findByRole('alertdialog');
		await user.click(within(restoreDialog).getByRole('button', { name: 'Restore' }));
		await waitFor(() => {
			expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
		});
		expect(restoredIds).toEqual([sampleCategories[1]!.id]);
		await waitFor(() => {
			const updatedRow = screen.getByText('Workshops').closest('tr')!;
			expect(within(updatedRow).getByText('Active')).toBeInTheDocument();
		});
	});

	it('displays 409 Conflict feedback guiding the user to archive when deleting a referenced Category, and deletes an unused Category', async () => {
		const user = userEvent.setup();
		let list = sampleCategories.map((item) => ({ ...item }));

		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			const url = new URL(req.url);
			if (url.pathname === '/api/v1/categories' && req.method === 'GET') {
				return jsonResponse({ items: list });
			}
			if (
				url.pathname === `/api/v1/categories/${sampleCategories[0]!.id}` &&
				req.method === 'DELETE'
			) {
				return jsonResponse(
					{
						title: 'Conflict',
						status: 409,
						detail: 'Category is referenced by existing content.'
					},
					409
				);
			}
			if (
				url.pathname === `/api/v1/categories/${sampleCategories[1]!.id}` &&
				req.method === 'DELETE'
			) {
				list = list.filter((item) => item.id !== sampleCategories[1]!.id);
				return new Response(null, { status: 204 });
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderCategoriesShell(adminSession, fetchMock);
		await router.load();

		const announcementsRow = (await screen.findByText('Announcements')).closest('tr')!;
		await user.click(within(announcementsRow).getByRole('button', { name: 'Delete' }));
		const conflictDialog = await screen.findByRole('alertdialog');
		await user.click(within(conflictDialog).getByRole('button', { name: 'Delete' }));

		expect(
			await within(conflictDialog).findByText(/category is referenced by existing content/i)
		).toBeInTheDocument();
		expect(within(conflictDialog).getByText(/archive this category instead/i)).toBeInTheDocument();
		await user.click(within(conflictDialog).getByRole('button', { name: 'Cancel' }));
		await waitFor(() => {
			expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
		});

		const workshopsRow = (await screen.findByText('Workshops')).closest('tr')!;
		await user.click(within(workshopsRow).getByRole('button', { name: 'Delete' }));
		const deleteDialog = await screen.findByRole('alertdialog');
		await user.click(within(deleteDialog).getByRole('button', { name: 'Delete' }));
		await waitFor(() => {
			expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
		});
		await waitFor(() => {
			expect(screen.queryByText('Workshops')).not.toBeInTheDocument();
		});
	});
});
