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
import { TagManagementPage, type Tag } from '@/features/taxonomy';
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

const sampleTags: Tag[] = [
	{
		id: 'aaaa1111-1111-1111-1111-111111111111',
		name: 'Public Health',
		slug: 'public-health',
		description: 'Health advisories and clinics.',
		status: 'active',
		usageCount: 6,
		archivedAt: null,
		createdAt: '2026-12-01T10:00:00Z',
		updatedAt: '2026-12-20T09:00:00Z'
	},
	{
		id: 'bbbb2222-2222-2222-2222-222222222222',
		name: 'Legacy Notice',
		slug: 'legacy-notice',
		description: 'Historical bulletins.',
		status: 'archived',
		usageCount: 0,
		archivedAt: '2026-12-15T12:00:00Z',
		createdAt: '2026-11-10T08:00:00Z',
		updatedAt: '2026-12-15T12:00:00Z'
	}
];

function renderTagsShell(staffMember: StaffMember, fetchMock: typeof globalThis.fetch) {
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

	const tagsRoute = createRoute({
		getParentRoute: () => rootRoute,
		path: '/admin/taxonomy/tags',
		staticData: {
			breadcrumb: 'Tags',
			title: 'Tags',
			description: 'Manage cross-cutting Tags, slugs, and archive status.'
		},
		component: () => (
			<TagManagementPage
				currentStaff={staffMember}
				client={apiClient}
				onSessionExpired={onSessionExpired}
			/>
		)
	});

	const router = createRouter({
		routeTree: rootRoute.addChildren([tagsRoute]),
		history: createMemoryHistory({ initialEntries: ['/admin/taxonomy/tags'] })
	});

	render(
		<QueryClientProvider client={queryClient}>
			<RouterProvider router={router} />
		</QueryClientProvider>
	);

	return { router, queryClient, onSessionExpired };
}

describe('Tag taxonomy navigation and access control', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('hides Taxonomy navigation and blocks editor-only Staff Members on /admin/taxonomy/tags', async () => {
		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			const url = new URL(req.url);
			if (url.pathname === '/api/v1/auth/me') {
				return jsonResponse(editorSession, 200);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderApp('/admin/taxonomy/tags', fetchMock);
		await router.load();

		expect(
			await screen.findByText(/administrator or operator role is required/i)
		).toBeInTheDocument();
		const sidebar = document.querySelector('[data-sidebar="sidebar"]') as HTMLElement;
		expect(sidebar).toBeInTheDocument();
		expect(within(sidebar).queryByText('Taxonomy')).not.toBeInTheDocument();
		expect(
			fetchMock.mock.calls.some(([input]) => (input as Request).url.includes('/api/v1/tags'))
		).toBe(false);
	});

	it.each([
		['administrator', adminSession],
		['operator', operatorSession]
	])('shows collapsible Taxonomy -> Tags link in sidebar for %s Role', async (_label, session) => {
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
		expect(await screen.findByRole('link', { name: 'Tags' })).toBeInTheDocument();
	});
});

describe('Tag list, filters, search, and error states', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('renders Tag rows with name, description, slug, status, usageCount and supports status filtering and search', async () => {
		const user = userEvent.setup();
		const requests: URL[] = [];

		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			const url = new URL(req.url);
			if (url.pathname === '/api/v1/tags' && req.method === 'GET') {
				requests.push(url);
				const status = url.searchParams.get('status');
				const search = url.searchParams.get('search')?.toLowerCase();
				const filtered = sampleTags.filter((item) => {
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

		const { router } = renderTagsShell(operatorSession, fetchMock);
		await router.load();

		const table = await screen.findByRole('table');
		expect(within(table).getByText('Public Health')).toBeInTheDocument();
		expect(within(table).getByText('Health advisories and clinics.')).toBeInTheDocument();
		expect(within(table).getByText('public-health')).toBeInTheDocument();
		expect(within(table).getByText('Active')).toBeInTheDocument();
		expect(within(table).getByText('6')).toBeInTheDocument();

		expect(within(table).getByText('Legacy Notice')).toBeInTheDocument();
		expect(within(table).getByText('legacy-notice')).toBeInTheDocument();
		expect(within(table).getByText('Archived')).toBeInTheDocument();
		expect(within(table).getByText('0')).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Filter by Status' }));
		await user.click(await screen.findByRole('menuitem', { name: 'Archived' }));
		await waitFor(() => {
			expect(requests.some((u) => u.searchParams.get('status') === 'archived')).toBe(true);
		});
		expect(screen.queryByText('Public Health')).not.toBeInTheDocument();
		expect(screen.getByText('Legacy Notice')).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: /reset/i }));
		expect(await screen.findByText('Public Health')).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Search' }));
		await user.type(await screen.findByPlaceholderText(/search by name or slug/i), 'legacy');
		await waitFor(() => {
			expect(requests.some((u) => u.searchParams.get('search') === 'legacy')).toBe(true);
		});
		expect(await screen.findByText('Legacy Notice')).toBeInTheDocument();
		expect(screen.queryByText('Public Health')).not.toBeInTheDocument();
	});

	it('redirects to /login?redirect=/admin/taxonomy/tags when list returns 401', async () => {
		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			const url = new URL(req.url);
			if (url.pathname === '/api/v1/auth/me') {
				return jsonResponse(operatorSession, 200);
			}
			if (url.pathname === '/api/v1/tags') {
				return jsonResponse(
					{ title: 'Unauthorized', status: 401, detail: 'Session expired.' },
					401
				);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderApp('/admin/taxonomy/tags', fetchMock);
		await router.load();

		await waitFor(() => {
			expect(router.state.location.pathname).toBe('/login');
			expect(router.state.location.search).toEqual({ redirect: '/admin/taxonomy/tags' });
		});
	});

	it('shows error alert on failure and recovers on Retry click', async () => {
		const user = userEvent.setup();
		let shouldFail = true;
		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			const url = new URL(req.url);
			if (url.pathname === '/api/v1/tags') {
				if (shouldFail) {
					return jsonResponse(
						{ title: 'Internal Error', status: 500, detail: 'Tag service unavailable.' },
						500
					);
				}
				return jsonResponse({ items: [sampleTags[0]] });
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderTagsShell(adminSession, fetchMock);
		await router.load();

		expect(await screen.findByText('Tag service unavailable.')).toBeInTheDocument();
		shouldFail = false;
		await user.click(screen.getByRole('button', { name: 'Retry' }));
		const table = await screen.findByRole('table');
		expect(within(table).getByText('Public Health')).toBeInTheDocument();
	});
});

describe('Tag create dialog', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('creates a Tag, validates required name, surfaces 409 Conflict error, and refreshes list', async () => {
		const user = userEvent.setup();
		const list = [...sampleTags];
		let conflictRejected = false;
		const postBodies: Array<Record<string, unknown>> = [];

		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			const url = new URL(req.url);
			if (url.pathname === '/api/v1/tags' && req.method === 'GET') {
				return jsonResponse({ items: list });
			}
			if (url.pathname === '/api/v1/tags' && req.method === 'POST') {
				const body = (await req.json()) as Record<string, unknown>;
				postBodies.push(body);
				if (!conflictRejected) {
					conflictRejected = true;
					return jsonResponse(
						{
							title: 'Conflict',
							status: 409,
							detail: 'A Tag with this slug already exists.'
						},
						409
					);
				}
				const created: Tag = {
					id: 'cccc3333-3333-3333-3333-333333333333',
					name: String(body.name),
					slug: String(body.slug ?? 'disaster-response'),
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

		const { router } = renderTagsShell(adminSession, fetchMock);
		await router.load();
		expect(await screen.findByText('Public Health')).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Add tag' }));
		const dialog = await screen.findByRole('dialog');

		await user.click(within(dialog).getByRole('button', { name: 'Create tag' }));
		expect(within(dialog).getByText('Name is required.')).toBeInTheDocument();

		await user.type(within(dialog).getByLabelText('Name'), 'Disaster Response');
		await user.type(within(dialog).getByLabelText(/slug/i), 'disaster-response');
		await user.type(within(dialog).getByLabelText(/description/i), 'Emergency updates.');

		await user.click(within(dialog).getByRole('button', { name: 'Create tag' }));
		expect(
			await within(dialog).findByText('A Tag with this slug already exists.')
		).toBeInTheDocument();
		expect(screen.getByRole('dialog')).toBeInTheDocument();

		await user.click(within(dialog).getByRole('button', { name: 'Create tag' }));
		await waitFor(() => {
			expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
		});

		expect(await screen.findByText('Disaster Response')).toBeInTheDocument();
		expect(postBodies[1]).toEqual({
			name: 'Disaster Response',
			slug: 'disaster-response',
			description: 'Emergency updates.'
		});
	});
});

describe('Tag edit dialog', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('preserves slug on rename unless explicitly changed', async () => {
		const user = userEvent.setup();
		const list = sampleTags.map((item) => ({ ...item }));
		const patchBodies: Array<Record<string, unknown>> = [];

		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			const url = new URL(req.url);
			if (url.pathname === '/api/v1/tags' && req.method === 'GET') {
				return jsonResponse({ items: list });
			}
			if (url.pathname === `/api/v1/tags/${sampleTags[0]!.id}` && req.method === 'PATCH') {
				const body = (await req.json()) as Record<string, unknown>;
				patchBodies.push(body);
				const updated: Tag = {
					...list[0]!,
					name: typeof body.name === 'string' ? body.name : list[0]!.name,
					slug: typeof body.slug === 'string' ? body.slug : list[0]!.slug
				};
				list[0] = updated;
				return jsonResponse(updated, 200);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderTagsShell(operatorSession, fetchMock);
		await router.load();
		const healthRow = (await screen.findByText('Public Health')).closest('tr')!;
		await user.click(within(healthRow).getByRole('button', { name: 'Edit' }));

		const dialog = await screen.findByRole('dialog');
		const nameInput = within(dialog).getByLabelText('Name');
		await user.clear(nameInput);
		await user.type(nameInput, 'Community Health');
		await user.click(within(dialog).getByRole('button', { name: 'Save changes' }));

		await waitFor(() => {
			expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
		});
		expect(await screen.findByText('Community Health')).toBeInTheDocument();
		expect(patchBodies[0]).toEqual({ name: 'Community Health' });

		const updatedRow = (await screen.findByText('Community Health')).closest('tr')!;
		await user.click(within(updatedRow).getByRole('button', { name: 'Edit' }));
		const slugDialog = await screen.findByRole('dialog');
		const slugInput = within(slugDialog).getByLabelText(/slug/i);
		await user.clear(slugInput);
		await user.type(slugInput, 'community-health');
		await user.click(within(slugDialog).getByRole('button', { name: 'Save changes' }));

		await waitFor(() => {
			expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
		});
		expect(await screen.findByText('community-health')).toBeInTheDocument();
		expect(patchBodies[1]).toEqual({ slug: 'community-health' });
	});
});

describe('Tag archive, restore, and delete actions', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('archives an active Tag and restores an archived Tag', async () => {
		const user = userEvent.setup();
		const list = sampleTags.map((item) => ({ ...item }));
		const archivedIds: string[] = [];
		const restoredIds: string[] = [];

		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			const url = new URL(req.url);
			if (url.pathname === '/api/v1/tags' && req.method === 'GET') {
				return jsonResponse({ items: list });
			}
			if (url.pathname === `/api/v1/tags/${sampleTags[0]!.id}/archive` && req.method === 'POST') {
				archivedIds.push(sampleTags[0]!.id);
				list[0] = { ...list[0]!, status: 'archived', archivedAt: '2026-12-25T10:00:00Z' };
				return jsonResponse(list[0], 200);
			}
			if (url.pathname === `/api/v1/tags/${sampleTags[1]!.id}/restore` && req.method === 'POST') {
				restoredIds.push(sampleTags[1]!.id);
				list[1] = { ...list[1]!, status: 'active', archivedAt: null };
				return jsonResponse(list[1], 200);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderTagsShell(adminSession, fetchMock);
		await router.load();

		const healthRow = (await screen.findByText('Public Health')).closest('tr')!;
		await user.click(within(healthRow).getByRole('button', { name: 'Archive' }));
		const archiveDialog = await screen.findByRole('alertdialog');
		await user.click(within(archiveDialog).getByRole('button', { name: 'Archive' }));
		await waitFor(() => {
			expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
		});
		expect(archivedIds).toEqual([sampleTags[0]!.id]);
		await waitFor(() => {
			const updatedRow = screen.getByText('Public Health').closest('tr')!;
			expect(within(updatedRow).getByText('Archived')).toBeInTheDocument();
		});

		const legacyRow = (await screen.findByText('Legacy Notice')).closest('tr')!;
		await user.click(within(legacyRow).getByRole('button', { name: 'Restore' }));
		const restoreDialog = await screen.findByRole('alertdialog');
		await user.click(within(restoreDialog).getByRole('button', { name: 'Restore' }));
		await waitFor(() => {
			expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
		});
		expect(restoredIds).toEqual([sampleTags[1]!.id]);
		await waitFor(() => {
			const updatedRow = screen.getByText('Legacy Notice').closest('tr')!;
			expect(within(updatedRow).getByText('Active')).toBeInTheDocument();
		});
	});

	it('displays 409 Conflict feedback guiding the user to archive when deleting a referenced Tag, and deletes an unused Tag', async () => {
		const user = userEvent.setup();
		let list = sampleTags.map((item) => ({ ...item }));

		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			const url = new URL(req.url);
			if (url.pathname === '/api/v1/tags' && req.method === 'GET') {
				return jsonResponse({ items: list });
			}
			if (url.pathname === `/api/v1/tags/${sampleTags[0]!.id}` && req.method === 'DELETE') {
				return jsonResponse(
					{
						title: 'Conflict',
						status: 409,
						detail: 'Tag is referenced by existing content.'
					},
					409
				);
			}
			if (url.pathname === `/api/v1/tags/${sampleTags[1]!.id}` && req.method === 'DELETE') {
				list = list.filter((item) => item.id !== sampleTags[1]!.id);
				return new Response(null, { status: 204 });
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderTagsShell(adminSession, fetchMock);
		await router.load();

		const healthRow = (await screen.findByText('Public Health')).closest('tr')!;
		await user.click(within(healthRow).getByRole('button', { name: 'Delete' }));
		const conflictDialog = await screen.findByRole('alertdialog');
		await user.click(within(conflictDialog).getByRole('button', { name: 'Delete' }));

		expect(
			await within(conflictDialog).findByText(/tag is referenced by existing content/i)
		).toBeInTheDocument();
		expect(within(conflictDialog).getByText(/archive this tag instead/i)).toBeInTheDocument();
		await user.click(within(conflictDialog).getByRole('button', { name: 'Cancel' }));
		await waitFor(() => {
			expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
		});

		const legacyRow = (await screen.findByText('Legacy Notice')).closest('tr')!;
		await user.click(within(legacyRow).getByRole('button', { name: 'Delete' }));
		const deleteDialog = await screen.findByRole('alertdialog');
		await user.click(within(deleteDialog).getByRole('button', { name: 'Delete' }));
		await waitFor(() => {
			expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
		});
		await waitFor(() => {
			expect(screen.queryByText('Legacy Notice')).not.toBeInTheDocument();
		});
	});
});
