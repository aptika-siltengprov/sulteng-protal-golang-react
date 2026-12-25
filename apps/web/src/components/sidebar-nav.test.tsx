import { RiPriceTag3Line } from '@remixicon/react';
import {
	createMemoryHistory,
	createRootRoute,
	createRoute,
	createRouter,
	RouterProvider
} from '@tanstack/react-router';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { Sidebar, SidebarProvider } from '@/components/ui/sidebar';
import { TooltipProvider } from '@/components/ui/tooltip';
import { SidebarNav, type NavGroup } from './sidebar-nav';

const taxonomyGroups: NavGroup[] = [
	{
		label: 'Content',
		items: [
			{
				title: 'Taxonomy',
				url: '/admin/taxonomy',
				icon: RiPriceTag3Line,
				items: [
					{ title: 'Categories', url: '/admin/taxonomy/categories', icon: RiPriceTag3Line },
					{ title: 'Tags', url: '/admin/taxonomy/tags', icon: RiPriceTag3Line }
				]
			}
		]
	}
];

function renderCollapsedSidebar(initialPath = '/admin') {
	const rootRoute = createRootRoute({
		component: () => (
			<TooltipProvider>
				<SidebarProvider defaultOpen={false}>
					<Sidebar collapsible="icon">
						<SidebarNav groups={taxonomyGroups} />
					</Sidebar>
				</SidebarProvider>
			</TooltipProvider>
		)
	});
	const adminRoute = createRoute({ getParentRoute: () => rootRoute, path: '/admin' });
	const categoriesRoute = createRoute({
		getParentRoute: () => rootRoute,
		path: '/admin/taxonomy/categories'
	});
	const tagsRoute = createRoute({
		getParentRoute: () => rootRoute,
		path: '/admin/taxonomy/tags'
	});
	const router = createRouter({
		routeTree: rootRoute.addChildren([adminRoute, categoriesRoute, tagsRoute]),
		history: createMemoryHistory({ initialEntries: [initialPath] })
	});
	render(<RouterProvider router={router} />);
	return router;
}

describe('SidebarNav collapsed desktop menu', () => {
	afterEach(() => {
		cleanup();
	});

	it('opens a dropdown with child links when collapsed on desktop', async () => {
		const user = userEvent.setup();
		const router = renderCollapsedSidebar('/admin');
		await router.load();

		const trigger = await screen.findByRole('button', { name: 'Taxonomy' });
		await user.click(trigger);

		const categoriesLink = await screen.findByRole('menuitem', { name: 'Categories' });
		const tagsLink = await screen.findByRole('menuitem', { name: 'Tags' });
		expect(categoriesLink).toHaveAttribute('href', '/admin/taxonomy/categories');
		expect(tagsLink).toHaveAttribute('href', '/admin/taxonomy/tags');
	});
});
