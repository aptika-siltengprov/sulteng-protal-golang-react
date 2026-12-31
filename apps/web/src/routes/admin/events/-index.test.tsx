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
import type { PortalEvent } from '@/features/events';
import { createApiClient } from '@/lib/api/client';
import type { RouterContext } from '../../__root';
import { Route as AdminRoute } from '../../admin';
import { Route as EditEventRoute } from './$eventId';
import { Route as EventsIndexRoute } from './index';
import { Route as NewEventRoute } from './new';
import { Route as IndexRoute } from '../index';
import { Route as LoginRoute } from '../../login';
import {
	adminSession,
	editorSession,
	jsonResponse,
	operatorSession,
	withAuthSession
} from '../../-taxonomy-test-utils';

const sampleEvent: PortalEvent = {
	id: '11111111-aaaa-1111-aaaa-111111111111',
	title: 'Digital Public Briefing',
	slug: 'digital-public-briefing',
	summary: 'Quarterly portal update',
	description: 'Detailed plain-text agenda.',
	startsAt: '2027-05-10T02:00:00Z',
	endsAt: '2027-05-10T04:00:00Z',
	isAllDay: false,
	timezone: 'Asia/Makassar',
	attendanceMode: 'hybrid',
	venueName: 'Main Auditorium',
	venueAddress: 'Jl. Merdeka 1',
	onlineUrl: 'https://meet.example.go.id/briefing',
	organizer: 'Diskominfo',
	coverImageUrl: null,
	contactInfo: null,
	registrationUrl: null,
	featured: false,
	feeLabel: 'Gratis',
	regency: 'Kota Palu',
	imageAlt: 'Digital Public Briefing banner',
	capacity: 100,
	registeredCount: 40,
	rundown: [],
	speakers: [],
	requirements: [],
	benefits: [],
	relatedArticleId: null,
	relatedArticle: null,
	categoryId: 'cat-archived-id',
	category: {
		id: 'cat-archived-id',
		name: 'Legacy Briefings',
		slug: 'legacy-briefings',
		status: 'archived'
	},
	tags: [
		{
			id: 'tag-archived-id',
			name: 'Legacy Tag',
			slug: 'legacy-tag',
			status: 'archived'
		}
	],
	status: 'published',
	publishedAt: '2027-04-01T00:00:00Z',
	cancelledAt: null,
	cancellationReason: null,
	archivedAt: null,
	createdBy: adminSession.id,
	updatedBy: adminSession.id,
	createdAt: '2027-03-01T00:00:00Z',
	updatedAt: '2027-04-01T00:00:00Z'
};

function renderEventsApp(initialEntry: string, fetchMock: typeof globalThis.fetch) {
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
	const eventsIndexRoute = createRoute({
		getParentRoute: () => adminParent,
		path: '/events/',
		ssr: false,
		staticData: EventsIndexRoute.options.staticData,
		validateSearch: EventsIndexRoute.options.validateSearch,
		loaderDeps: EventsIndexRoute.options.loaderDeps,
		loader: EventsIndexRoute.options.loader,
		component: EventsIndexRoute.options.component
	});
	const newEventRoute = createRoute({
		...NewEventRoute.options,
		getParentRoute: () => adminParent,
		path: '/events/new',
		loader: NewEventRoute.options.loader
	});
	const editEventRoute = createRoute({
		...EditEventRoute.options,
		getParentRoute: () => adminParent,
		path: '/events/$eventId',
		loader: EditEventRoute.options.loader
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
			adminRoute.addChildren([adminIndexRoute, eventsIndexRoute, newEventRoute, editEventRoute])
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

describe('Events navigation and RBAC', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('hides Events navigation and blocks operator-only Staff Members on /admin/events', async () => {
		const fetchMock = withAuthSession(operatorSession, () => new Response(null, { status: 404 }));
		const { router } = renderEventsApp('/admin/events', fetchMock);
		await router.load();

		expect(
			await screen.findByText(/administrator or editor role is required/i)
		).toBeInTheDocument();
		const sidebar = document.querySelector('[data-sidebar="sidebar"]') as HTMLElement;
		expect(within(sidebar).queryByRole('link', { name: 'Events' })).not.toBeInTheDocument();
		expect(
			fetchMock.mock.calls.some(([input]) => (input as Request).url.includes('/api/v1/events'))
		).toBe(false);
	});

	it.each([
		['administrator', adminSession],
		['editor', editorSession]
	])('shows Events link in sidebar for %s Role', async (_label, session) => {
		const fetchMock = withAuthSession(session, (_req, url) => {
			if (url.pathname === '/api/v1/health') {
				return jsonResponse({ status: 'ok', database: 'up' });
			}
			return new Response(null, { status: 404 });
		});

		renderEventsApp('/admin', fetchMock);
		const link = await screen.findByRole('link', { name: 'Events' });
		expect(link).toBeInTheDocument();
	});
});

describe('Events management table and forms', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('renders events table and triggers archive action', async () => {
		const user = userEvent.setup();
		let archivedCalled = false;
		const fetchMock = withAuthSession(editorSession, (req, url) => {
			if (url.pathname === '/api/v1/categories') {
				return jsonResponse({ items: [] });
			}
			if (url.pathname === '/api/v1/events' && req.method === 'GET') {
				return jsonResponse({
					items: archivedCalled ? [] : [sampleEvent],
					page: 1,
					pageSize: 10,
					totalItems: archivedCalled ? 0 : 1,
					totalPages: archivedCalled ? 0 : 1
				});
			}
			if (url.pathname === `/api/v1/events/${sampleEvent.id}/archive` && req.method === 'POST') {
				archivedCalled = true;
				return jsonResponse({ ...sampleEvent, archivedAt: '2027-04-02T00:00:00Z' });
			}
			return new Response(null, { status: 404 });
		});

		renderEventsApp('/admin/events', fetchMock);
		expect(await screen.findByText('Digital Public Briefing')).toBeInTheDocument();
		expect(screen.getByText('Hybrid')).toBeInTheDocument();
		expect(screen.getByText('Published')).toBeInTheDocument();

		const row = screen.getByText('Digital Public Briefing').closest('tr')!;
		await user.hover(row);
		await user.click(within(row).getByRole('button', { name: /archive/i }));

		await waitFor(() => expect(archivedCalled).toBe(true));
	});

	it('validates create form client-side and surfaces RFC 9457 conflict errors', async () => {
		const user = userEvent.setup();
		const fetchMock = withAuthSession(adminSession, (req, url) => {
			if (url.pathname === '/api/v1/categories') {
				return jsonResponse({ items: [] });
			}
			if (url.pathname === '/api/v1/tags') {
				return jsonResponse({ items: [] });
			}
			if (url.pathname === '/api/v1/events' && req.method === 'POST') {
				return jsonResponse(
					{
						type: 'https://gov-portal.local/problems/conflict',
						title: 'Conflict',
						status: 409,
						detail: 'event slug is already in use'
					},
					409
				);
			}
			return new Response(null, { status: 404 });
		});

		renderEventsApp('/admin/events/new', fetchMock);
		await user.click(await screen.findByRole('button', { name: /create event/i }));

		expect(await screen.findByText('Title is required.')).toBeInTheDocument();

		await user.type(screen.getByLabelText('Title'), 'Duplicate Event');
		await user.click(screen.getByRole('button', { name: /create event/i }));

		expect(await screen.findByText('Start date and time is required.')).toBeInTheDocument();
		await user.type(screen.getByLabelText('Event dates'), '2027-06-01');
		await user.click(screen.getByRole('button', { name: /create event/i }));

		expect(await screen.findByText('event slug is already in use')).toBeInTheDocument();
	});

	it('preserves archived taxonomy options and warns when editing slug of a published event', async () => {
		const user = userEvent.setup();
		const fetchMock = withAuthSession(adminSession, (req, url) => {
			if (url.pathname === `/api/v1/events/${sampleEvent.id}` && req.method === 'GET') {
				return jsonResponse(sampleEvent);
			}
			if (url.pathname === '/api/v1/categories') {
				return jsonResponse({
					items: [
						{
							id: 'cat-active-id',
							contentType: 'event',
							name: 'Workshops',
							slug: 'workshops',
							status: 'active',
							usageCount: 0,
							createdAt: '2027-01-01T00:00:00Z',
							updatedAt: '2027-01-01T00:00:00Z'
						}
					]
				});
			}
			if (url.pathname === '/api/v1/tags') {
				return jsonResponse({
					items: [
						{
							id: 'tag-active-id',
							name: 'Digital',
							slug: 'digital',
							status: 'active',
							usageCount: 0,
							createdAt: '2027-01-01T00:00:00Z',
							updatedAt: '2027-01-01T00:00:00Z'
						}
					]
				});
			}
			return new Response(null, { status: 404 });
		});

		renderEventsApp(`/admin/events/${sampleEvent.id}`, fetchMock);

		expect(await screen.findByDisplayValue('Digital Public Briefing')).toBeInTheDocument();

		const slugInput = screen.getByLabelText(/slug/i);
		await user.clear(slugInput);
		await user.type(slugInput, 'new-public-slug');

		expect(await screen.findByText(/changing slug breaks existing links/i)).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: /taxonomy & status/i }));
		expect(screen.getByText('Legacy Briefings (Archived)')).toBeInTheDocument();
		expect(screen.getByText('Legacy Tag')).toBeInTheDocument();
		expect(screen.getByText('Audit attribution')).toBeInTheDocument();
		expect(screen.getAllByText(adminSession.id).length).toBeGreaterThanOrEqual(1);
		expect(screen.getByRole('button', { name: /set draft/i })).toBeInTheDocument();
		expect(screen.getByRole('button', { name: /archive event/i })).toBeInTheDocument();
	});

	it('shows empty state on /admin/events when search returns no matches', async () => {
		const fetchMock = withAuthSession(editorSession, (req, url) => {
			if (url.pathname === '/api/v1/categories') {
				return jsonResponse({ items: [] });
			}
			if (url.pathname === '/api/v1/events' && req.method === 'GET') {
				return jsonResponse({
					items: [],
					page: 1,
					pageSize: 10,
					totalItems: 0,
					totalPages: 0
				});
			}
			return new Response(null, { status: 404 });
		});

		renderEventsApp('/admin/events?search=nonexistent', fetchMock);
		expect(await screen.findByText('No events match the current filters.')).toBeInTheDocument();
	});

	it('submits create form successfully and navigates to edit page', async () => {
		const user = userEvent.setup();
		let postBody: Record<string, unknown> | null = null;
		const fetchMock = withAuthSession(adminSession, async (req, url) => {
			if (url.pathname === '/api/v1/categories') {
				return jsonResponse({ items: [] });
			}
			if (url.pathname === '/api/v1/tags') {
				return jsonResponse({ items: [] });
			}
			if (url.pathname === '/api/v1/events' && req.method === 'POST') {
				postBody = (await req.json()) as Record<string, unknown>;
				return jsonResponse({ ...sampleEvent, id: 'created-event-id', title: 'New Briefing' }, 201);
			}
			if (url.pathname === '/api/v1/events/created-event-id' && req.method === 'GET') {
				return jsonResponse({ ...sampleEvent, id: 'created-event-id', title: 'New Briefing' });
			}
			return new Response(null, { status: 404 });
		});

		renderEventsApp('/admin/events/new', fetchMock);
		await user.type(await screen.findByLabelText('Title'), 'New Briefing');
		const descEditor = screen.getByRole('textbox', { name: 'Description' });
		await user.click(descEditor);
		await user.paste('Full agenda details.');
		await user.click(screen.getByRole('button', { name: 'Next' }));
		await user.type(await screen.findByLabelText('Event dates'), '2027-06-01');
		await user.click(screen.getByRole('button', { name: /create event/i }));

		await waitFor(() => expect(postBody).not.toBeNull());
		expect((postBody as Record<string, unknown> | null)?.title).toBe('New Briefing');
		expect((postBody as Record<string, unknown> | null)?.description).toBe(
			'<p>Full agenda details.</p>'
		);
		expect(await screen.findByDisplayValue('New Briefing')).toBeInTheDocument();
	});

	it('submits edit form and triggers explicit lifecycle action on edit page', async () => {
		const user = userEvent.setup();
		const patchBodies: Array<Record<string, unknown>> = [];
		const fetchMock = withAuthSession(adminSession, async (req, url) => {
			if (url.pathname === `/api/v1/events/${sampleEvent.id}` && req.method === 'GET') {
				return jsonResponse(sampleEvent);
			}
			if (url.pathname === '/api/v1/categories') {
				return jsonResponse({ items: [] });
			}
			if (url.pathname === '/api/v1/tags') {
				return jsonResponse({ items: [] });
			}
			if (url.pathname === `/api/v1/events/${sampleEvent.id}` && req.method === 'PATCH') {
				patchBodies.push((await req.json()) as Record<string, unknown>);
				return jsonResponse({ ...sampleEvent, status: 'draft' });
			}
			if (url.pathname === '/api/v1/events' && req.method === 'GET') {
				return jsonResponse({
					items: [sampleEvent],
					page: 1,
					pageSize: 10,
					totalItems: 1,
					totalPages: 1
				});
			}
			return new Response(null, { status: 404 });
		});

		renderEventsApp(`/admin/events/${sampleEvent.id}`, fetchMock);
		expect(await screen.findByDisplayValue('Digital Public Briefing')).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: /taxonomy & status/i }));
		await user.click(screen.getByRole('button', { name: /set draft/i }));
		await waitFor(() => expect(patchBodies.length).toBeGreaterThanOrEqual(1));
		expect(patchBodies[0]?.status).toBe('draft');
	});

	it('submits updated rich text description when editing an event', async () => {
		const user = userEvent.setup();
		let patchPayload: Record<string, unknown> | null = null;
		const fetchMock = withAuthSession(adminSession, async (req, url) => {
			if (url.pathname === `/api/v1/events/${sampleEvent.id}` && req.method === 'GET') {
				return jsonResponse(sampleEvent);
			}
			if (url.pathname === '/api/v1/categories') {
				return jsonResponse({ items: [] });
			}
			if (url.pathname === '/api/v1/tags') {
				return jsonResponse({ items: [] });
			}
			if (url.pathname === `/api/v1/events/${sampleEvent.id}` && req.method === 'PATCH') {
				patchPayload = (await req.json()) as Record<string, unknown>;
				return jsonResponse({ ...sampleEvent, description: patchPayload.description });
			}
			return new Response(null, { status: 404 });
		});

		renderEventsApp(`/admin/events/${sampleEvent.id}`, fetchMock);
		await screen.findByDisplayValue('Digital Public Briefing');

		const descEditor = screen.getByRole('textbox', { name: 'Description' });
		await user.click(descEditor);
		await user.paste('Updated event agenda.');
		await user.click(screen.getByRole('button', { name: 'Save changes' }));

		await waitFor(() => expect(patchPayload).not.toBeNull());
		expect((patchPayload as Record<string, unknown> | null)?.description).toEqual(
			expect.stringContaining('Updated event agenda.')
		);
	});

	it('disables the rich text editor while submitting', async () => {
		const user = userEvent.setup();
		let resolvePost!: (res: Response) => void;
		const pendingPost = new Promise<Response>((resolve) => {
			resolvePost = resolve;
		});

		const fetchMock = withAuthSession(adminSession, (req, url) => {
			if (url.pathname === '/api/v1/categories') return jsonResponse({ items: [] });
			if (url.pathname === '/api/v1/tags') return jsonResponse({ items: [] });
			if (url.pathname === '/api/v1/events' && req.method === 'POST') {
				return pendingPost;
			}
			return new Response(null, { status: 404 });
		});

		renderEventsApp('/admin/events/new', fetchMock);
		await user.type(await screen.findByLabelText('Title'), 'Pending Event');
		await user.click(screen.getByRole('button', { name: 'Next' }));
		await user.type(await screen.findByLabelText('Event dates'), '2027-06-01');
		await user.click(screen.getByRole('button', { name: /create event/i }));

		await waitFor(() => expect(screen.getByRole('button', { name: /saving/i })).toBeDisabled());

		resolvePost(
			jsonResponse({ ...sampleEvent, id: 'pending-event-id', title: 'Pending Event' }, 201)
		);
	});

	it('disables status transition select when editing an archived event', async () => {
		const user = userEvent.setup();
		const archivedEvent: PortalEvent = {
			...sampleEvent,
			archivedAt: '2027-04-02T00:00:00Z'
		};
		const fetchMock = withAuthSession(adminSession, (req, url) => {
			if (url.pathname === `/api/v1/events/${archivedEvent.id}` && req.method === 'GET') {
				return jsonResponse(archivedEvent);
			}
			if (url.pathname === '/api/v1/categories') {
				return jsonResponse({ items: [] });
			}
			if (url.pathname === '/api/v1/tags') {
				return jsonResponse({ items: [] });
			}
			return new Response(null, { status: 404 });
		});

		renderEventsApp(`/admin/events/${archivedEvent.id}`, fetchMock);
		await screen.findByDisplayValue('Digital Public Briefing');
		await user.click(screen.getByRole('button', { name: /taxonomy & status/i }));
		expect(
			await screen.findByText(/restore this event before changing its status/i)
		).toBeInTheDocument();
		expect(screen.getByRole('button', { name: /restore event/i })).toBeInTheDocument();
		expect(screen.queryByRole('button', { name: /set draft/i })).not.toBeInTheDocument();
	});

	it('displays seat counts in the list and adjusts them with +1 / -1 controls', async () => {
		const user = userEvent.setup();
		const unlimitedEvent: PortalEvent = {
			...sampleEvent,
			id: '22222222-bbbb-2222-bbbb-222222222222',
			title: 'Open Community Forum',
			slug: 'open-community-forum',
			capacity: null,
			registeredCount: 0
		};
		let currentLimitedCount = 99;
		const postedDeltas: Array<{ id: string; delta: number }> = [];

		const fetchMock = withAuthSession(editorSession, async (req, url) => {
			if (url.pathname === '/api/v1/categories') return jsonResponse({ items: [] });
			if (url.pathname === '/api/v1/events' && req.method === 'GET') {
				return jsonResponse({
					items: [{ ...sampleEvent, registeredCount: currentLimitedCount }, unlimitedEvent],
					page: 1,
					pageSize: 10,
					totalItems: 2,
					totalPages: 1
				});
			}
			const match = /^\/api\/v1\/events\/([^/]+)\/registered-count$/.exec(url.pathname);
			if (match && req.method === 'POST') {
				const body = (await req.json()) as { delta: number };
				postedDeltas.push({ id: match[1]!, delta: body.delta });
				if (match[1] === sampleEvent.id) {
					currentLimitedCount += body.delta;
					return jsonResponse({ ...sampleEvent, registeredCount: currentLimitedCount });
				}
			}
			return new Response(null, { status: 404 });
		});

		renderEventsApp('/admin/events', fetchMock);
		expect(await screen.findByText('99 / 100')).toBeInTheDocument();

		const unlimitedRow = screen.getByText('Open Community Forum').closest('tr')!;
		expect(within(unlimitedRow).getByText('0')).toBeInTheDocument();
		expect(
			within(unlimitedRow).getByRole('button', {
				name: 'Decrease registered count for Open Community Forum'
			})
		).toBeDisabled();

		const limitedRow = screen.getByText('Digital Public Briefing').closest('tr')!;
		await user.click(
			within(limitedRow).getByRole('button', {
				name: 'Increase registered count for Digital Public Briefing'
			})
		);

		await waitFor(() => expect(postedDeltas).toEqual([{ id: sampleEvent.id, delta: 1 }]));
		expect(await screen.findByText('100 / 100')).toBeInTheDocument();
		expect(
			within(limitedRow).getByRole('button', {
				name: 'Increase registered count for Digital Public Briefing'
			})
		).toBeDisabled();

		await user.click(
			within(limitedRow).getByRole('button', {
				name: 'Decrease registered count for Digital Public Briefing'
			})
		);
		await waitFor(() =>
			expect(postedDeltas).toEqual([
				{ id: sampleEvent.id, delta: 1 },
				{ id: sampleEvent.id, delta: -1 }
			])
		);
		expect(await screen.findByText('99 / 100')).toBeInTheDocument();
	});

	it('surfaces 422 error when adjusting registered count fails in the list', async () => {
		const user = userEvent.setup();
		const fetchMock = withAuthSession(editorSession, async (req, url) => {
			if (url.pathname === '/api/v1/categories') return jsonResponse({ items: [] });
			if (url.pathname === '/api/v1/events' && req.method === 'GET') {
				return jsonResponse({
					items: [sampleEvent],
					page: 1,
					pageSize: 10,
					totalItems: 1,
					totalPages: 1
				});
			}
			if (
				url.pathname === `/api/v1/events/${sampleEvent.id}/registered-count` &&
				req.method === 'POST'
			) {
				return jsonResponse(
					{
						type: 'https://gov-portal.local/problems/validation',
						title: 'Validation Error',
						status: 422,
						detail: 'Event is already at capacity.'
					},
					422
				);
			}
			return new Response(null, { status: 404 });
		});

		renderEventsApp('/admin/events', fetchMock);
		const row = (await screen.findByText('Digital Public Briefing')).closest('tr')!;
		await user.click(within(row).getByRole('button', { name: /increase registered count/i }));

		expect(await screen.findByText('Event is already at capacity.')).toBeInTheDocument();
	});

	it('redirects to login on 401 when adjusting registered count in the list', async () => {
		const user = userEvent.setup();
		let unauthorizedTriggered = false;
		const fetchMock = withAuthSession(editorSession, async (req, url) => {
			if (unauthorizedTriggered && url.pathname === '/api/v1/auth/me') {
				return jsonResponse({ title: 'Unauthorized', status: 401 }, 401);
			}
			if (url.pathname === '/api/v1/categories') return jsonResponse({ items: [] });
			if (url.pathname === '/api/v1/events' && req.method === 'GET') {
				return jsonResponse({
					items: [sampleEvent],
					page: 1,
					pageSize: 10,
					totalItems: 1,
					totalPages: 1
				});
			}
			if (
				url.pathname === `/api/v1/events/${sampleEvent.id}/registered-count` &&
				req.method === 'POST'
			) {
				unauthorizedTriggered = true;
				return jsonResponse({ title: 'Unauthorized', status: 401 }, 401);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderEventsApp('/admin/events', fetchMock);
		const row = (await screen.findByText('Digital Public Briefing')).closest('tr')!;
		await user.click(within(row).getByRole('button', { name: /increase registered count/i }));

		await waitFor(() => expect(router.state.location.pathname).toBe('/login'));
	});

	it('submits create form with public portal fields, structured repeatable items, and related article', async () => {
		const user = userEvent.setup();
		let postBody: Record<string, unknown> | null = null;
		const articleId = '33333333-cccc-3333-cccc-333333333333';

		const fetchMock = withAuthSession(adminSession, async (req, url) => {
			if (url.pathname === '/api/v1/categories') return jsonResponse({ items: [] });
			if (url.pathname === '/api/v1/tags') return jsonResponse({ items: [] });
			if (url.pathname === '/api/v1/articles') {
				return jsonResponse({
					items: [
						{
							id: articleId,
							title: 'Digital Governance Report',
							slug: 'digital-governance-report',
							status: 'published',
							tags: [],
							createdAt: '2027-01-01T00:00:00Z',
							updatedAt: '2027-01-01T00:00:00Z'
						}
					],
					page: 1,
					pageSize: 100,
					totalItems: 1,
					totalPages: 1
				});
			}
			if (url.pathname === '/api/v1/events' && req.method === 'POST') {
				postBody = (await req.json()) as Record<string, unknown>;
				return jsonResponse(
					{
						...sampleEvent,
						id: 'created-full-id',
						title: 'Sulteng Digital Summit',
						featured: true,
						feeLabel: 'Gratis',
						regency: 'Kota Palu',
						imageAlt: 'Summit banner',
						capacity: 50,
						registeredCount: 5,
						relatedArticleId: articleId
					},
					201
				);
			}
			if (url.pathname === '/api/v1/events/created-full-id' && req.method === 'GET') {
				return jsonResponse({
					...sampleEvent,
					id: 'created-full-id',
					title: 'Sulteng Digital Summit'
				});
			}
			return new Response(null, { status: 404 });
		});

		renderEventsApp('/admin/events/new', fetchMock);
		await user.type(await screen.findByLabelText('Title'), 'Sulteng Digital Summit');
		await user.click(screen.getByRole('button', { name: 'Next' }));
		await user.type(await screen.findByLabelText('Event dates'), '2027-06-01');
		await user.click(screen.getByRole('button', { name: 'Next' }));

		const regencyOptions = Array.from(
			document.querySelectorAll('#sulteng-regencies-list option')
		).map((el) => el.getAttribute('value'));
		expect(regencyOptions).toContain('Kota Palu');
		expect(regencyOptions).toContain('Kabupaten Donggala');
		expect(regencyOptions).toContain('13 Kabupaten/Kota (Daring)');
		await user.click(screen.getByRole('switch', { name: /featured event/i }));
		await user.type(screen.getByLabelText('Fee label'), 'Gratis');
		await user.type(screen.getByLabelText('Regency / City'), 'Kota Palu');
		await user.type(screen.getByLabelText('Cover image alt text'), 'Summit banner');
		await user.type(screen.getByLabelText(/capacity/i), '50');
		const regInput = screen.getByLabelText('Registered count');
		await user.clear(regInput);
		await user.type(regInput, '5');

		const relatedTrigger = await screen.findByLabelText('Related article');
		await user.click(relatedTrigger);
		await user.click(await screen.findByRole('option', { name: 'Digital Governance Report' }));

		await user.click(screen.getByRole('button', { name: 'Next' }));

		await user.click(await screen.findByRole('button', { name: /add rundown item/i }));
		await user.type(screen.getByLabelText('Rundown item 1 time'), '09:00');
		await user.type(screen.getByLabelText('Rundown item 1 title'), 'Opening');
		await user.click(screen.getByRole('button', { name: /add rundown item/i }));
		await user.type(screen.getByLabelText('Rundown item 2 time'), '08:30');
		await user.type(screen.getByLabelText('Rundown item 2 title'), 'Registration');
		await user.click(screen.getByRole('button', { name: 'Move rundown item 2 up' }));

		await user.click(screen.getByRole('button', { name: /add speaker/i }));
		await user.type(screen.getByLabelText('Speaker 1 name'), 'Budi Santoso');
		await user.type(screen.getByLabelText('Speaker 1 role'), 'Keynote');
		await user.type(screen.getByLabelText('Speaker 1 institution'), 'Diskominfo');

		await user.click(screen.getByRole('button', { name: /add requirement/i }));
		await user.type(screen.getByLabelText('Requirement 1'), 'Bring ID card');
		await user.click(screen.getByRole('button', { name: /add requirement/i }));
		await user.type(screen.getByLabelText('Requirement 2'), 'Remove me');
		await user.click(screen.getByRole('button', { name: 'Remove requirement 2' }));

		await user.click(screen.getByRole('button', { name: /add benefit/i }));
		await user.type(screen.getByLabelText('Benefit 1'), 'Certificate');

		await user.click(screen.getByRole('button', { name: /create event/i }));

		await waitFor(() => expect(postBody).not.toBeNull());
		expect(postBody).toMatchObject({
			title: 'Sulteng Digital Summit',
			featured: true,
			feeLabel: 'Gratis',
			regency: 'Kota Palu',
			imageAlt: 'Summit banner',
			capacity: 50,
			registeredCount: 5,
			relatedArticleId: articleId,
			rundown: [
				{ time: '08:30', title: 'Registration' },
				{ time: '09:00', title: 'Opening' }
			],
			speakers: [{ name: 'Budi Santoso', role: 'Keynote', institution: 'Diskominfo' }],
			requirements: ['Bring ID card'],
			benefits: ['Certificate']
		});
	});

	it('adjusts registered count on the edit form and handles boundary and 422 states', async () => {
		const user = userEvent.setup();
		let currentCount = 99;
		let failNext = false;

		const fetchMock = withAuthSession(adminSession, async (req, url) => {
			if (url.pathname === `/api/v1/events/${sampleEvent.id}` && req.method === 'GET') {
				return jsonResponse({ ...sampleEvent, capacity: 100, registeredCount: currentCount });
			}
			if (url.pathname === '/api/v1/categories') return jsonResponse({ items: [] });
			if (url.pathname === '/api/v1/tags') return jsonResponse({ items: [] });
			if (url.pathname === '/api/v1/articles') {
				return jsonResponse({ items: [], page: 1, pageSize: 100, totalItems: 0, totalPages: 0 });
			}
			if (
				url.pathname === `/api/v1/events/${sampleEvent.id}/registered-count` &&
				req.method === 'POST'
			) {
				if (failNext) {
					return jsonResponse(
						{ title: 'Validation Error', status: 422, detail: 'Capacity reached.' },
						422
					);
				}
				const body = (await req.json()) as { delta: number };
				currentCount += body.delta;
				return jsonResponse({ ...sampleEvent, capacity: 100, registeredCount: currentCount });
			}
			return new Response(null, { status: 404 });
		});

		renderEventsApp(`/admin/events/${sampleEvent.id}`, fetchMock);
		expect(await screen.findByDisplayValue('Digital Public Briefing')).toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: /metadata & links/i }));

		const incBtn = screen.getByRole('button', { name: /increase registered count/i });
		const decBtn = screen.getByRole('button', { name: /decrease registered count/i });

		await user.click(incBtn);
		await waitFor(() => expect(screen.getByLabelText('Registered count')).toHaveValue(100));
		expect(incBtn).toBeDisabled();

		failNext = true;
		await user.click(decBtn);
		expect(await screen.findByText('Capacity reached.')).toBeInTheDocument();
	});

	it('disables the stepper at the bound before the background refetch completes', async () => {
		const user = userEvent.setup();
		let detailLoads = 0;

		const fetchMock = withAuthSession(adminSession, async (req, url) => {
			if (url.pathname === `/api/v1/events/${sampleEvent.id}` && req.method === 'GET') {
				detailLoads += 1;
				if (detailLoads > 1) return new Promise<Response>(() => {});
				return jsonResponse({ ...sampleEvent, capacity: 100, registeredCount: 99 });
			}
			if (url.pathname === '/api/v1/categories') return jsonResponse({ items: [] });
			if (url.pathname === '/api/v1/tags') return jsonResponse({ items: [] });
			if (url.pathname === '/api/v1/articles') {
				return jsonResponse({ items: [], page: 1, pageSize: 100, totalItems: 0, totalPages: 0 });
			}
			if (
				url.pathname === `/api/v1/events/${sampleEvent.id}/registered-count` &&
				req.method === 'POST'
			) {
				return jsonResponse({ ...sampleEvent, capacity: 100, registeredCount: 100 });
			}
			return new Response(null, { status: 404 });
		});

		renderEventsApp(`/admin/events/${sampleEvent.id}`, fetchMock);
		expect(await screen.findByDisplayValue('Digital Public Briefing')).toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: /metadata & links/i }));

		const incBtn = screen.getByRole('button', { name: /increase registered count/i });
		await user.click(incBtn);

		await waitFor(() => expect(screen.getByLabelText('Registered count')).toHaveValue(100));
		await waitFor(() => expect(detailLoads).toBeGreaterThan(1));
		expect(incBtn).toBeDisabled();
	});

	it('redirects to login on 401 when adjusting registered count on the edit form', async () => {
		const user = userEvent.setup();
		let unauthorizedTriggered = false;
		const fetchMock = withAuthSession(adminSession, async (req, url) => {
			if (unauthorizedTriggered && url.pathname === '/api/v1/auth/me') {
				return jsonResponse({ title: 'Unauthorized', status: 401 }, 401);
			}
			if (url.pathname === `/api/v1/events/${sampleEvent.id}` && req.method === 'GET') {
				return jsonResponse({ ...sampleEvent, capacity: 100, registeredCount: 40 });
			}
			if (url.pathname === '/api/v1/categories') return jsonResponse({ items: [] });
			if (url.pathname === '/api/v1/tags') return jsonResponse({ items: [] });
			if (url.pathname === '/api/v1/articles') {
				return jsonResponse({ items: [], page: 1, pageSize: 100, totalItems: 0, totalPages: 0 });
			}
			if (
				url.pathname === `/api/v1/events/${sampleEvent.id}/registered-count` &&
				req.method === 'POST'
			) {
				unauthorizedTriggered = true;
				return jsonResponse({ title: 'Unauthorized', status: 401 }, 401);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderEventsApp(`/admin/events/${sampleEvent.id}`, fetchMock);
		expect(await screen.findByDisplayValue('Digital Public Briefing')).toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: /metadata & links/i }));

		await user.click(screen.getByRole('button', { name: /increase registered count/i }));
		await waitFor(() => expect(router.state.location.pathname).toBe('/login'));
	});
});
