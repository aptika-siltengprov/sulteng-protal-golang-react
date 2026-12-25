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
import type { StaffMember } from '@/features/auth';
import { StaffManagementPage, isAdministrator, type StaffMemberDetail } from '@/features/staff';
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
	roles: ['operator', 'editor'],
	mustChangePassword: false,
	tempPasswordExpiresAt: null
};

const sampleStaffMembers: StaffMemberDetail[] = [
	{
		id: '11111111-1111-1111-1111-111111111111',
		email: 'admin@gov.local',
		displayName: 'Grace Hopper',
		roles: ['administrator'],
		status: 'active',
		isActive: true,
		mustChangePassword: false,
		tempPasswordExpiresAt: null,
		resetRequiredBeforeEnable: false,
		lastLoginAt: '2026-12-20T09:00:00Z',
		deletedAt: null,
		createdAt: '2026-12-01T10:00:00Z',
		updatedAt: '2026-12-20T09:00:00Z'
	},
	{
		id: '33333333-3333-3333-3333-333333333333',
		email: 'restored@gov.local',
		displayName: 'Alan Turing',
		roles: ['operator', 'editor'],
		status: 'disabled',
		isActive: false,
		mustChangePassword: true,
		tempPasswordExpiresAt: null,
		resetRequiredBeforeEnable: true,
		lastLoginAt: null,
		deletedAt: null,
		createdAt: '2026-11-15T08:00:00Z',
		updatedAt: '2026-12-10T08:00:00Z'
	}
];

const activeEditor: StaffMemberDetail = {
	id: '66666666-6666-6666-6666-666666666666',
	email: 'editor@gov.local',
	displayName: 'Margaret Hamilton',
	roles: ['editor'],
	status: 'active',
	isActive: true,
	mustChangePassword: false,
	tempPasswordExpiresAt: null,
	resetRequiredBeforeEnable: false,
	lastLoginAt: '2026-12-22T09:00:00Z',
	deletedAt: null,
	createdAt: '2026-12-05T10:00:00Z',
	updatedAt: '2026-12-22T09:00:00Z'
};

const deletedStaffMember: StaffMemberDetail = {
	id: '44444444-4444-4444-4444-444444444444',
	email: 'departed@gov.local',
	displayName: 'Katherine Johnson',
	roles: ['editor'],
	status: 'deleted',
	isActive: false,
	mustChangePassword: true,
	tempPasswordExpiresAt: null,
	resetRequiredBeforeEnable: true,
	lastLoginAt: '2026-10-01T12:00:00Z',
	deletedAt: '2026-11-01T12:00:00Z',
	createdAt: '2026-09-01T12:00:00Z',
	updatedAt: '2026-11-01T12:00:00Z'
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

// Mounts the admin shell without __root.tsx's <html>/<body> wrapper so Base UI
// portal interactions (Dialog, AlertDialog, DropdownMenu) behave accurately in jsdom.
function renderUsersShell(staffMember: StaffMember, fetchMock: typeof globalThis.fetch) {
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
					<AppSidebar isAdministrator={isAdministrator(staffMember.roles)} />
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

	const usersRoute = createRoute({
		getParentRoute: () => rootRoute,
		path: '/admin/users',
		staticData: {
			breadcrumb: 'User Management',
			title: 'User Management',
			description: 'Manage Staff Members, Roles, and password access.'
		},
		component: () => (
			<StaffManagementPage
				currentStaff={staffMember}
				client={apiClient}
				onSessionExpired={onSessionExpired}
			/>
		)
	});

	const router = createRouter({
		routeTree: rootRoute.addChildren([usersRoute]),
		history: createMemoryHistory({ initialEntries: ['/admin/users'] })
	});

	render(
		<QueryClientProvider client={queryClient}>
			<RouterProvider router={router} />
		</QueryClientProvider>
	);

	return { router, queryClient, onSessionExpired };
}

describe('User Management access control', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('hides User Management sidebar link and shows access denied on direct /admin/users navigation for non-administrators', async () => {
		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			if (req.url === 'http://localhost/api/v1/auth/me') {
				return jsonResponse(operatorSession, 200);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderApp('/admin/users', fetchMock);
		await router.load();

		expect(await screen.findByText(/administrator role is required/i)).toBeInTheDocument();
		const sidebar = document.querySelector('[data-sidebar="sidebar"]') as HTMLElement;
		expect(sidebar).toBeInTheDocument();
		expect(
			within(sidebar).queryByRole('link', { name: 'User Management' })
		).not.toBeInTheDocument();
		expect(
			fetchMock.mock.calls.some(([input]) =>
				(input as Request).url.includes('/api/v1/staff-members')
			)
		).toBe(false);
	});

	it('shows User Management sidebar link for administrators on /admin', async () => {
		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			if (req.url === 'http://localhost/api/v1/auth/me') {
				return jsonResponse(adminSession, 200);
			}
			if (req.url === 'http://localhost/api/v1/health') {
				return jsonResponse({ status: 'ok', database: 'up' }, 200);
			}
			return new Response(null, { status: 404 });
		});

		renderApp('/admin', fetchMock);

		expect(await screen.findByRole('link', { name: 'User Management' })).toBeInTheDocument();
	});
});

describe('User Management directory, filters, and error states', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('renders Users tab rows with initials, name, email, Role badges, status, reset-required notice, last login/Never, created date, and default pageSize=10', async () => {
		const user = userEvent.setup();
		const requests: URL[] = [];
		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			const url = new URL(req.url);
			if (url.pathname === '/api/v1/auth/me') {
				return jsonResponse(adminSession, 200);
			}
			if (url.pathname === '/api/v1/staff-members') {
				requests.push(url);
				if (url.searchParams.get('status') === 'deleted') {
					return jsonResponse({
						items: [deletedStaffMember],
						page: 1,
						pageSize: 10,
						totalItems: 1,
						totalPages: 1
					});
				}
				return jsonResponse({
					items: sampleStaffMembers,
					page: Number(url.searchParams.get('page') ?? '1'),
					pageSize: Number(url.searchParams.get('pageSize') ?? '10'),
					totalItems: 12,
					totalPages: 2
				});
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderUsersShell(adminSession, fetchMock);
		await router.load();

		const table = await screen.findByRole('table');
		expect(within(table).getByText('Grace Hopper')).toBeInTheDocument();
		expect(within(table).getByText('GH')).toBeInTheDocument();
		expect(within(table).getByText('admin@gov.local')).toBeInTheDocument();
		expect(within(table).getByText('Administrator')).toBeInTheDocument();
		expect(within(table).getByText('Active')).toBeInTheDocument();

		expect(screen.getByText('Alan Turing')).toBeInTheDocument();
		expect(screen.getByText('AT')).toBeInTheDocument();
		expect(screen.getByText('restored@gov.local')).toBeInTheDocument();
		expect(screen.getByText('Operator')).toBeInTheDocument();
		expect(screen.getByText('Editor')).toBeInTheDocument();
		expect(screen.getByText('Disabled')).toBeInTheDocument();
		expect(screen.getByText('Password reset required')).toBeInTheDocument();
		expect(screen.getByText('Never')).toBeInTheDocument();
		expect(screen.getByText(/Page 1 of 2/)).toBeInTheDocument();

		expect(requests[0]?.searchParams.get('pageSize')).toBe('10');
		expect(requests[0]?.searchParams.get('page')).toBe('1');

		await user.click(screen.getByRole('button', { name: 'Search' }));
		await user.type(await screen.findByPlaceholderText(/search by name or email/i), 'Alan');
		await waitFor(() => {
			expect(requests.some((u) => u.searchParams.get('search') === 'Alan')).toBe(true);
		});
		await user.keyboard('{Escape}');
		await waitFor(() => {
			expect(screen.queryByPlaceholderText(/search by name or email/i)).not.toBeInTheDocument();
		});

		await user.click(screen.getByRole('button', { name: 'Next page' }));
		await waitFor(() => {
			expect(requests.some((u) => u.searchParams.get('page') === '2')).toBe(true);
		});

		await user.click(screen.getByRole('button', { name: 'Filter by Status' }));
		await user.click(await screen.findByRole('menuitem', { name: 'Deleted' }));
		const deletedRow = (await screen.findByText('Katherine Johnson')).closest('tr')!;
		expect(within(deletedRow).getByText('Deleted')).toBeInTheDocument();
		expect(requests.some((u) => u.searchParams.get('status') === 'deleted')).toBe(true);
	});

	it('redirects to /login?redirect=/admin/users when staff list returns 401', async () => {
		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			const url = new URL(req.url);
			if (url.pathname === '/api/v1/auth/me') {
				return jsonResponse(adminSession, 200);
			}
			if (url.pathname === '/api/v1/staff-members') {
				return jsonResponse(
					{ title: 'Unauthorized', status: 401, detail: 'Session expired.' },
					401
				);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderApp('/admin/users', fetchMock);
		await router.load();

		await waitFor(() => {
			expect(router.state.location.pathname).toBe('/login');
			expect(router.state.location.search).toEqual({ redirect: '/admin/users' });
		});
	});

	it('shows error state and recovers on Retry click', async () => {
		const user = userEvent.setup();
		let shouldFail = true;
		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			const url = new URL(req.url);
			if (url.pathname === '/api/v1/auth/me') {
				return jsonResponse(adminSession, 200);
			}
			if (url.pathname === '/api/v1/staff-members') {
				if (shouldFail) {
					return jsonResponse(
						{ title: 'Internal Error', status: 500, detail: 'Database temporarily unavailable.' },
						500
					);
				}
				return jsonResponse({
					items: [sampleStaffMembers[0]],
					page: 1,
					pageSize: 10,
					totalItems: 1,
					totalPages: 1
				});
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderUsersShell(adminSession, fetchMock);
		await router.load();

		expect(await screen.findByText('Database temporarily unavailable.')).toBeInTheDocument();
		shouldFail = false;
		await user.click(screen.getByRole('button', { name: 'Retry' }));
		const table = await screen.findByRole('table');
		expect(within(table).getByText('Grace Hopper')).toBeInTheDocument();
	});

	it('shows forbidden alert when staff list returns 403', async () => {
		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			const url = new URL(req.url);
			if (url.pathname === '/api/v1/auth/me') {
				return jsonResponse(adminSession, 200);
			}
			if (url.pathname === '/api/v1/staff-members') {
				return jsonResponse(
					{ title: 'Forbidden', status: 403, detail: 'Administrator role required.' },
					403
				);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderApp('/admin/users', fetchMock);
		await router.load();

		expect(await screen.findByText('Administrator role required.')).toBeInTheDocument();
	});
});

describe('User Management create and edit dialogs', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('creates a Staff Member using generated password and copy controls, surfaces duplicate email, and refreshes list on success', async () => {
		const user = userEvent.setup();
		const writeText = vi.fn().mockResolvedValue(undefined);
		Object.defineProperty(navigator, 'clipboard', {
			value: { writeText },
			configurable: true
		});

		const list = [...sampleStaffMembers];
		let duplicateRejected = false;
		const postBodies: Array<Record<string, unknown>> = [];

		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			const url = new URL(req.url);
			if (url.pathname === '/api/v1/staff-members' && req.method === 'GET') {
				return jsonResponse({
					items: list,
					page: 1,
					pageSize: 10,
					totalItems: list.length,
					totalPages: 1
				});
			}
			if (url.pathname === '/api/v1/staff-members' && req.method === 'POST') {
				const body = (await req.json()) as Record<string, unknown>;
				postBodies.push(body);
				if (!duplicateRejected) {
					duplicateRejected = true;
					return jsonResponse(
						{
							title: 'Conflict',
							status: 409,
							detail: 'A Staff Member with this email already exists.'
						},
						409
					);
				}
				const created: StaffMemberDetail = {
					id: '55555555-5555-5555-5555-555555555555',
					email: String(body.email),
					displayName: String(body.displayName),
					roles: body.roles as StaffMemberDetail['roles'],
					status: 'active',
					isActive: true,
					mustChangePassword: true,
					tempPasswordExpiresAt: '2026-12-25T12:00:00Z',
					resetRequiredBeforeEnable: false,
					lastLoginAt: null,
					deletedAt: null,
					createdAt: '2026-12-24T12:00:00Z',
					updatedAt: '2026-12-24T12:00:00Z'
				};
				list.unshift(created);
				return jsonResponse(created, 201);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderUsersShell(adminSession, fetchMock);
		await router.load();
		expect(await screen.findByText('Grace Hopper')).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Add staff member' }));
		const dialog = await screen.findByRole('dialog');

		await user.click(within(dialog).getByRole('button', { name: 'Create staff member' }));
		expect(within(dialog).getByText('Full name is required.')).toBeInTheDocument();
		expect(within(dialog).getByText('Email is required.')).toBeInTheDocument();
		expect(within(dialog).getByText('Select at least one role.')).toBeInTheDocument();

		await user.type(within(dialog).getByLabelText('Full name'), 'Barbara Liskov');
		await user.type(within(dialog).getByLabelText('Email'), 'barbara@gov.local');
		await user.click(within(dialog).getByRole('checkbox', { name: 'Operator' }));
		await user.click(within(dialog).getByRole('checkbox', { name: 'Editor' }));

		await user.click(within(dialog).getByRole('button', { name: 'Generate password' }));
		await user.click(within(dialog).getByRole('button', { name: 'Copy password' }));
		await waitFor(() => {
			expect(writeText).toHaveBeenCalledTimes(1);
		});
		expect(within(dialog).getByText('Password copied.')).toBeInTheDocument();

		await user.click(within(dialog).getByRole('button', { name: 'Create staff member' }));
		expect(
			await within(dialog).findByText('A Staff Member with this email already exists.')
		).toBeInTheDocument();
		expect(screen.getByRole('dialog')).toBeInTheDocument();

		await user.click(within(dialog).getByRole('button', { name: 'Create staff member' }));
		await waitFor(() => {
			expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
		});

		expect(await screen.findByText('Barbara Liskov')).toBeInTheDocument();
		expect(postBodies[1]).toMatchObject({
			displayName: 'Barbara Liskov',
			email: 'barbara@gov.local',
			roles: ['operator', 'editor']
		});
		expect(typeof postBodies[1]?.temporaryPassword).toBe('string');
		expect((postBodies[1]?.temporaryPassword as string).length).toBe(16);
	});

	it('locks self Role checkboxes in Edit dialog and saves display name change', async () => {
		const user = userEvent.setup();
		const patchBodies: Array<Record<string, unknown>> = [];
		const list = [...sampleStaffMembers];

		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			const url = new URL(req.url);
			if (url.pathname === '/api/v1/staff-members' && req.method === 'GET') {
				return jsonResponse({
					items: list,
					page: 1,
					pageSize: 10,
					totalItems: list.length,
					totalPages: 1
				});
			}
			if (
				url.pathname === `/api/v1/staff-members/${sampleStaffMembers[0]!.id}` &&
				req.method === 'PATCH'
			) {
				const body = (await req.json()) as Record<string, unknown>;
				patchBodies.push(body);
				const updated = { ...list[0]!, displayName: String(body.displayName) };
				list[0] = updated;
				return jsonResponse(updated, 200);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderUsersShell(adminSession, fetchMock);
		await router.load();
		expect(await screen.findByText('Grace Hopper')).toBeInTheDocument();

		const graceRow = (await screen.findByText('Grace Hopper')).closest('tr')!;
		await user.click(within(graceRow).getByRole('button', { name: 'Edit' }));

		const dialog = await screen.findByRole('dialog');
		expect(within(dialog).getByRole('checkbox', { name: 'Administrator' })).toHaveAttribute(
			'aria-disabled',
			'true'
		);
		expect(
			within(dialog).getByText(/another administrator must change your roles/i)
		).toBeInTheDocument();

		const nameInput = within(dialog).getByLabelText('Full name');
		await user.clear(nameInput);
		await user.type(nameInput, 'Grace M. Hopper');
		await user.click(within(dialog).getByRole('button', { name: 'Save changes' }));

		await waitFor(() => {
			expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
		});
		expect(await screen.findByText('Grace M. Hopper')).toBeInTheDocument();
		expect(patchBodies[0]).toEqual({
			displayName: 'Grace M. Hopper'
		});
	});

	it('sends only changed fields when saving a name correction so concurrent role changes are preserved', async () => {
		const user = userEvent.setup();
		const list = [...sampleStaffMembers, activeEditor];
		const patchBodies: Array<Record<string, unknown>> = [];

		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			const url = new URL(req.url);
			if (url.pathname === '/api/v1/staff-members' && req.method === 'GET') {
				return jsonResponse({
					items: list,
					page: 1,
					pageSize: 10,
					totalItems: list.length,
					totalPages: 1
				});
			}
			if (url.pathname === `/api/v1/staff-members/${activeEditor.id}` && req.method === 'PATCH') {
				const body = (await req.json()) as Record<string, unknown>;
				patchBodies.push(body);
				const updated = { ...activeEditor, displayName: String(body.displayName) };
				list[2] = updated;
				return jsonResponse(updated, 200);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderUsersShell(adminSession, fetchMock);
		await router.load();
		expect(await screen.findByText('Margaret Hamilton')).toBeInTheDocument();

		const margaretRow = (await screen.findByText('Margaret Hamilton')).closest('tr')!;
		await user.click(within(margaretRow).getByRole('button', { name: 'Edit' }));

		const dialog = await screen.findByRole('dialog');
		const nameInput = within(dialog).getByLabelText('Full name');
		await user.clear(nameInput);
		await user.type(nameInput, 'Margaret H. Hamilton');
		await user.click(within(dialog).getByRole('button', { name: 'Save changes' }));

		await waitFor(() => {
			expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
		});
		expect(patchBodies).toEqual([{ displayName: 'Margaret H. Hamilton' }]);
	});
});

describe('User Management lifecycle actions and protections', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('disables self-actions, blocks Enable until password reset, and restores deleted records as the only action', async () => {
		const user = userEvent.setup();
		const usersList = [...sampleStaffMembers, activeEditor];
		let deletedList = [deletedStaffMember];
		const restoredIds: string[] = [];
		const resetBodies: Array<Record<string, unknown>> = [];

		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			const url = new URL(req.url);
			if (url.pathname === '/api/v1/staff-members' && req.method === 'GET') {
				if (url.searchParams.get('status') === 'deleted') {
					return jsonResponse({
						items: deletedList,
						page: 1,
						pageSize: 10,
						totalItems: deletedList.length,
						totalPages: 1
					});
				}
				return jsonResponse({
					items: usersList,
					page: 1,
					pageSize: 10,
					totalItems: usersList.length,
					totalPages: 1
				});
			}
			if (
				url.pathname === `/api/v1/staff-members/${deletedStaffMember.id}/restore` &&
				req.method === 'POST'
			) {
				restoredIds.push(deletedStaffMember.id);
				deletedList = [];
				const restored: StaffMemberDetail = {
					...deletedStaffMember,
					status: 'disabled',
					resetRequiredBeforeEnable: true,
					deletedAt: null
				};
				usersList.unshift(restored);
				return jsonResponse(restored, 200);
			}
			if (
				url.pathname === `/api/v1/staff-members/${deletedStaffMember.id}/reset-password` &&
				req.method === 'POST'
			) {
				const body = (await req.json()) as Record<string, unknown>;
				resetBodies.push(body);
				const idx = usersList.findIndex((item) => item.id === deletedStaffMember.id);
				if (idx !== -1) {
					usersList[idx] = { ...usersList[idx]!, resetRequiredBeforeEnable: false };
				}
				return jsonResponse(usersList[idx], 200);
			}
			if (
				url.pathname === `/api/v1/staff-members/${deletedStaffMember.id}/enable` &&
				req.method === 'POST'
			) {
				const idx = usersList.findIndex((item) => item.id === deletedStaffMember.id);
				if (idx !== -1) {
					usersList[idx] = { ...usersList[idx]!, status: 'active' };
				}
				return jsonResponse(usersList[idx], 200);
			}
			if (
				url.pathname === `/api/v1/staff-members/${sampleStaffMembers[1]!.id}/reset-password` &&
				req.method === 'POST'
			) {
				const body = (await req.json()) as Record<string, unknown>;
				resetBodies.push(body);
				const updated = { ...sampleStaffMembers[1]!, resetRequiredBeforeEnable: false };
				const idx = usersList.findIndex((item) => item.id === sampleStaffMembers[1]!.id);
				if (idx !== -1) {
					usersList[idx] = updated;
				}
				return jsonResponse(updated, 200);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderUsersShell(adminSession, fetchMock);
		await router.load();
		expect(await screen.findByText('Grace Hopper')).toBeInTheDocument();

		const graceRow = (await screen.findByText('Grace Hopper')).closest('tr')!;
		expect(within(graceRow).getByRole('button', { name: 'Reset password' })).toBeDisabled();
		expect(within(graceRow).getByRole('button', { name: 'Disable' })).toBeDisabled();
		expect(within(graceRow).getByRole('button', { name: 'Delete' })).toBeDisabled();

		const alanRow = (await screen.findByText('Alan Turing')).closest('tr')!;
		expect(within(alanRow).getByRole('button', { name: 'Enable' })).toBeDisabled();
		await user.click(within(alanRow).getByRole('button', { name: 'Reset password' }));

		const resetDialog = await screen.findByRole('dialog');
		await user.click(within(resetDialog).getByRole('button', { name: 'Generate password' }));
		await user.click(within(resetDialog).getByRole('button', { name: 'Reset password' }));
		await waitFor(() => {
			expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
		});
		expect(resetBodies).toHaveLength(1);
		expect(typeof resetBodies[0]?.temporaryPassword).toBe('string');

		await user.click(screen.getByRole('button', { name: 'Filter by Status' }));
		await user.click(await screen.findByRole('menuitem', { name: 'Deleted' }));
		const deletedRow = (await screen.findByText('Katherine Johnson')).closest('tr')!;
		const rowButtons = within(deletedRow).getAllByRole('button');
		expect(rowButtons).toHaveLength(1);
		expect(rowButtons[0]).toHaveAttribute('aria-label', 'Restore');

		await user.click(rowButtons[0]!);
		const confirmDialog = await screen.findByRole('alertdialog');
		await user.click(within(confirmDialog).getByRole('button', { name: 'Restore' }));
		await waitFor(() => {
			expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
		});
		expect(restoredIds).toEqual([deletedStaffMember.id]);

		await user.click(screen.getByRole('button', { name: 'Filter by Status' }));
		await user.click(await screen.findByRole('menuitem', { name: 'Clear filter' }));
		const restoredRow = (await screen.findByText('Katherine Johnson')).closest('tr')!;
		expect(within(restoredRow).getByRole('button', { name: 'Enable' })).toBeDisabled();
		await user.click(within(restoredRow).getByRole('button', { name: 'Reset password' }));

		const restoredResetDialog = await screen.findByRole('dialog');
		await user.click(
			within(restoredResetDialog).getByRole('button', { name: 'Generate password' })
		);
		await user.click(within(restoredResetDialog).getByRole('button', { name: 'Reset password' }));
		await waitFor(() => {
			expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
		});

		const katherineRowAfterReset = (await screen.findByText('Katherine Johnson')).closest('tr')!;
		const enableButton = within(katherineRowAfterReset).getByRole('button', { name: 'Enable' });
		expect(enableButton).not.toBeDisabled();
		await user.click(enableButton);
		const enableDialog = await screen.findByRole('alertdialog');
		await user.click(within(enableDialog).getByRole('button', { name: 'Enable' }));
		await waitFor(() => {
			expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
		});
		const katherineRow = (await screen.findByText('Katherine Johnson')).closest('tr')!;
		expect(within(katherineRow).getByText('Active')).toBeInTheDocument();
	});

	it('confirms disable and soft delete and surfaces last-administrator conflict errors', async () => {
		const user = userEvent.setup();
		let usersList = [...sampleStaffMembers, activeEditor];
		let rejectDisable = true;

		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			const url = new URL(req.url);
			if (url.pathname === '/api/v1/staff-members' && req.method === 'GET') {
				return jsonResponse({
					items: usersList,
					page: 1,
					pageSize: 10,
					totalItems: usersList.length,
					totalPages: 1
				});
			}
			if (
				url.pathname === `/api/v1/staff-members/${activeEditor.id}/disable` &&
				req.method === 'POST'
			) {
				if (rejectDisable) {
					rejectDisable = false;
					return jsonResponse(
						{
							title: 'Conflict',
							status: 409,
							detail: 'At least one active administrator must remain.'
						},
						409
					);
				}
				const disabled: StaffMemberDetail = {
					...activeEditor,
					status: 'disabled',
					isActive: false
				};
				usersList = usersList.map((item) => (item.id === activeEditor.id ? disabled : item));
				return jsonResponse(disabled, 200);
			}
			if (url.pathname === `/api/v1/staff-members/${activeEditor.id}` && req.method === 'DELETE') {
				usersList = usersList.filter((item) => item.id !== activeEditor.id);
				return jsonResponse({ ...activeEditor, status: 'deleted', isActive: false }, 200);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderUsersShell(adminSession, fetchMock);
		await router.load();
		expect(await screen.findByText('Margaret Hamilton')).toBeInTheDocument();

		const margaretRow = (await screen.findByText('Margaret Hamilton')).closest('tr')!;
		await user.click(within(margaretRow).getByRole('button', { name: 'Disable' }));
		const disableDialog = await screen.findByRole('alertdialog');
		await user.click(within(disableDialog).getByRole('button', { name: 'Disable' }));
		expect(
			await within(disableDialog).findByText('At least one active administrator must remain.')
		).toBeInTheDocument();

		await user.click(within(disableDialog).getByRole('button', { name: 'Disable' }));
		await waitFor(() => {
			expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
		});

		const margaretRowAfterDisable = (await screen.findByText('Margaret Hamilton')).closest('tr')!;
		await user.click(within(margaretRowAfterDisable).getByRole('button', { name: 'Delete' }));
		const deleteDialog = await screen.findByRole('alertdialog');
		await user.click(within(deleteDialog).getByRole('button', { name: 'Delete' }));
		await waitFor(() => {
			expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
		});
		await waitFor(() => {
			expect(screen.queryByText('Margaret Hamilton')).not.toBeInTheDocument();
		});
	});

	it('steps pagination back to page 1 after deleting the last Staff Member on page 2', async () => {
		const user = userEvent.setup();
		let page2Items: StaffMemberDetail[] = [activeEditor];
		const requestedPages: number[] = [];

		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			const url = new URL(req.url);
			if (url.pathname === '/api/v1/staff-members' && req.method === 'GET') {
				const page = Number(url.searchParams.get('page') ?? '1');
				requestedPages.push(page);
				const totalItems = sampleStaffMembers.length + page2Items.length;
				const totalPages = page2Items.length > 0 ? 2 : 1;
				return jsonResponse({
					items: page === 2 ? page2Items : sampleStaffMembers,
					page,
					pageSize: 10,
					totalItems,
					totalPages
				});
			}
			if (url.pathname === `/api/v1/staff-members/${activeEditor.id}` && req.method === 'DELETE') {
				page2Items = [];
				return jsonResponse({ ...activeEditor, status: 'deleted', isActive: false }, 200);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderUsersShell(adminSession, fetchMock);
		await router.load();
		expect(await screen.findByText('Grace Hopper')).toBeInTheDocument();
		expect(screen.getByText(/Page 1 of 2/)).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Next page' }));
		const margaretRow = (await screen.findByText('Margaret Hamilton')).closest('tr')!;
		expect(screen.getByText(/Page 2 of 2/)).toBeInTheDocument();

		await user.click(within(margaretRow).getByRole('button', { name: 'Delete' }));
		const deleteDialog = await screen.findByRole('alertdialog');
		await user.click(within(deleteDialog).getByRole('button', { name: 'Delete' }));

		await waitFor(() => {
			expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
		});
		expect(await screen.findByText('Grace Hopper')).toBeInTheDocument();
		expect(screen.getByText(/Page 1 of 1/)).toBeInTheDocument();
		expect(requestedPages[requestedPages.length - 1]).toBe(1);
	});

	it('steps pagination back to page 1 after disabling the last matching Staff Member on page 2', async () => {
		const user = userEvent.setup();
		let page2Items: StaffMemberDetail[] = [activeEditor];
		const requestedPages: number[] = [];

		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			const url = new URL(req.url);
			if (url.pathname === '/api/v1/staff-members' && req.method === 'GET') {
				const page = Number(url.searchParams.get('page') ?? '1');
				requestedPages.push(page);
				const totalItems = sampleStaffMembers.length + page2Items.length;
				const totalPages = page2Items.length > 0 ? 2 : 1;
				return jsonResponse({
					items: page === 2 ? page2Items : sampleStaffMembers,
					page,
					pageSize: 10,
					totalItems,
					totalPages
				});
			}
			if (
				url.pathname === `/api/v1/staff-members/${activeEditor.id}/disable` &&
				req.method === 'POST'
			) {
				page2Items = [];
				return jsonResponse({ ...activeEditor, status: 'disabled' }, 200);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderUsersShell(adminSession, fetchMock);
		await router.load();
		expect(await screen.findByText('Grace Hopper')).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Next page' }));
		const margaretRow = (await screen.findByText('Margaret Hamilton')).closest('tr')!;
		expect(screen.getByText(/Page 2 of 2/)).toBeInTheDocument();

		await user.click(within(margaretRow).getByRole('button', { name: 'Disable' }));
		const disableDialog = await screen.findByRole('alertdialog');
		await user.click(within(disableDialog).getByRole('button', { name: 'Disable' }));

		await waitFor(() => {
			expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
		});
		expect(await screen.findByText('Grace Hopper')).toBeInTheDocument();
		expect(screen.getByText(/Page 1 of 1/)).toBeInTheDocument();
		expect(requestedPages[requestedPages.length - 1]).toBe(1);
	});

	it('sends combined role and status filters together', async () => {
		const user = userEvent.setup();
		const requests: URL[] = [];

		const fetchMock = vi.fn<typeof globalThis.fetch>().mockImplementation(async (input) => {
			const req = input as Request;
			const url = new URL(req.url);
			if (url.pathname === '/api/v1/staff-members' && req.method === 'GET') {
				requests.push(url);
				return jsonResponse({
					items: [sampleStaffMembers[1]],
					page: 1,
					pageSize: 10,
					totalItems: 1,
					totalPages: 1
				});
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderUsersShell(adminSession, fetchMock);
		await router.load();
		expect(await screen.findByText('Alan Turing')).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Filter by Role' }));
		await user.click(await screen.findByRole('menuitem', { name: 'Operator' }));

		await user.click(screen.getByRole('button', { name: 'Filter by Status' }));
		await user.click(await screen.findByRole('menuitem', { name: 'Disabled' }));

		await waitFor(() => {
			expect(
				requests.some(
					(u) =>
						u.searchParams.get('role') === 'operator' && u.searchParams.get('status') === 'disabled'
				)
			).toBe(true);
		});
	});
});
