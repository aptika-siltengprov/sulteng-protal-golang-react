import { cleanup, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Tag } from '@/features/taxonomy';
import {
	adminSession,
	editorSession,
	jsonResponse,
	operatorSession,
	renderTaxonomyApp,
	withAuthSession
} from '../../-taxonomy-test-utils';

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

describe('Tag taxonomy navigation and access control', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('hides Taxonomy navigation and blocks editor-only Staff Members on /admin/taxonomy/tags', async () => {
		const fetchMock = withAuthSession(editorSession, () => new Response(null, { status: 404 }));

		const { router } = renderTaxonomyApp('/admin/taxonomy/tags', fetchMock);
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
	])('shows Taxonomy group with Tags link in sidebar for %s Role', async (_label, session) => {
		const fetchMock = withAuthSession(session, (_req, url) => {
			if (url.pathname === '/api/v1/health') {
				return jsonResponse({ status: 'ok', database: 'up' }, 200);
			}
			return new Response(null, { status: 404 });
		});

		renderTaxonomyApp('/admin', fetchMock);

		const sidebar = (await screen.findByRole('link', { name: 'Tags' })).closest(
			'[data-sidebar="sidebar"]'
		) as HTMLElement;
		expect(within(sidebar).getByText('Taxonomy')).toBeInTheDocument();
		expect(within(sidebar).getByRole('link', { name: 'Tags' })).toBeInTheDocument();
	});
});

describe('Tag list, filters, search, and error states', () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	it('renders Tag rows with name, description, slug, status, usageCount and supports status filtering and search via route search params', async () => {
		const user = userEvent.setup();
		const requests: URL[] = [];

		const fetchMock = withAuthSession(operatorSession, (req, url) => {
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

		const { router } = renderTaxonomyApp('/admin/taxonomy/tags', fetchMock);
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
			expect(router.state.location.search).toMatchObject({ status: 'archived' });
			expect(requests.some((u) => u.searchParams.get('status') === 'archived')).toBe(true);
		});
		expect(screen.queryByText('Public Health')).not.toBeInTheDocument();
		expect(screen.getByText('Legacy Notice')).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: /reset/i }));
		expect(await screen.findByText('Public Health')).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Search' }));
		await user.type(await screen.findByPlaceholderText(/search by name or slug/i), 'legacy');
		await waitFor(() => {
			expect(router.state.location.search).toMatchObject({ search: 'legacy' });
			expect(requests.some((u) => u.searchParams.get('search') === 'legacy')).toBe(true);
		});
		expect(await screen.findByText('Legacy Notice')).toBeInTheDocument();
		expect(screen.queryByText('Public Health')).not.toBeInTheDocument();
	});

	it('treats explicit status=all as inactive filter for empty state and drops invalid search params', async () => {
		const fetchMock = withAuthSession(operatorSession, (req, url) => {
			if (url.pathname === '/api/v1/tags' && req.method === 'GET') {
				return jsonResponse({ items: [] });
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderTaxonomyApp('/admin/taxonomy/tags?status=all&pageSize=999', fetchMock);
		await router.load();

		expect(await screen.findByText('No Tags found.')).toBeInTheDocument();
		expect(
			screen.queryByText(/no tags match the current search and filters/i)
		).not.toBeInTheDocument();
		expect(screen.queryByRole('button', { name: /reset/i })).not.toBeInTheDocument();
		expect(router.state.location.search).toEqual({ status: 'all' });
	});

	it('redirects to /login?redirect=/admin/taxonomy/tags when list returns 401', async () => {
		const fetchMock = withAuthSession(operatorSession, (_req, url) => {
			if (url.pathname === '/api/v1/tags') {
				return jsonResponse(
					{ title: 'Unauthorized', status: 401, detail: 'Session expired.' },
					401
				);
			}
			return new Response(null, { status: 404 });
		});

		const { router } = renderTaxonomyApp('/admin/taxonomy/tags', fetchMock);
		await router.load();

		await waitFor(() => {
			expect(router.state.location.pathname).toBe('/login');
			expect(router.state.location.search).toEqual({ redirect: '/admin/taxonomy/tags' });
		});
	});

	it('shows error alert on failure and recovers on Retry click', async () => {
		const user = userEvent.setup();
		let shouldFail = true;
		const fetchMock = withAuthSession(adminSession, (_req, url) => {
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

		const { router } = renderTaxonomyApp('/admin/taxonomy/tags', fetchMock);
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

		const fetchMock = withAuthSession(adminSession, async (req, url) => {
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

		const { router } = renderTaxonomyApp('/admin/taxonomy/tags', fetchMock);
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

		const fetchMock = withAuthSession(operatorSession, async (req, url) => {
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

		const { router } = renderTaxonomyApp('/admin/taxonomy/tags', fetchMock);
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

		const fetchMock = withAuthSession(adminSession, (req, url) => {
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

		const { router } = renderTaxonomyApp('/admin/taxonomy/tags', fetchMock);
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

		const fetchMock = withAuthSession(adminSession, (req, url) => {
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

		const { router } = renderTaxonomyApp('/admin/taxonomy/tags', fetchMock);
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
