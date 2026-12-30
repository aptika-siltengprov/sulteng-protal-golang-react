import {
	RiArticleLine,
	RiBookOpenLine,
	RiCalendarEventLine,
	RiCodeSSlashLine,
	RiDashboardLine,
	RiExternalLinkLine,
	RiGroupLine,
	RiHashtag,
	RiMenuLine,
	RiPriceTag3Line,
	RiSettings3Line,
	RiUserLine
} from '@remixicon/react';
import type { NavGroup } from '@/components/sidebar-nav';

export const navGroups: NavGroup[] = [
	{
		label: 'main-menu',
		items: [
			{
				title: 'Dashboard',
				url: '/admin',
				icon: RiDashboardLine
			},
			{
				title: 'Articles',
				url: '/admin/articles',
				icon: RiArticleLine,
				articlesOnly: true
			},
			{
				title: 'Events',
				url: '/admin/events',
				icon: RiCalendarEventLine,
				eventsOnly: true
			}
		]
	},
	{
		label: 'taxonomy',
		items: [
			{
				title: 'Categories',
				url: '/admin/taxonomy/categories',
				icon: RiPriceTag3Line,
				taxonomyOnly: true
			},
			{
				title: 'Tags',
				url: '/admin/taxonomy/tags',
				icon: RiHashtag,
				taxonomyOnly: true
			}
		]
	},
	{
		label: 'administration',
		items: [
			{
				title: 'User Management',
				url: '/admin/users',
				icon: RiGroupLine,
				adminOnly: true
			},
			{
				title: 'Site Settings',
				url: '/admin/settings',
				icon: RiSettings3Line,
				adminOnly: true
			},
			{
				title: 'Portal Navigation',
				url: '/admin/navigation',
				icon: RiMenuLine,
				adminOnly: true
			},
			{
				title: 'Staff profile',
				url: '/admin/profile',
				icon: RiUserLine
			}
		]
	},
	{
		label: 'resources',
		items: [
			{
				title: 'Public portal',
				url: '/',
				icon: RiExternalLinkLine
			},
			{
				title: 'API Docs',
				url: '/api/docs',
				icon: RiBookOpenLine,
				external: true
			},
			{
				title: 'OpenAPI YAML',
				url: '/api/openapi.yaml',
				icon: RiCodeSSlashLine,
				external: true
			}
		]
	}
];

export function navGroupLabel(label: string): string {
	switch (label) {
		case 'main-menu':
			return 'Main Menu';
		case 'taxonomy':
			return 'Taxonomy';
		case 'administration':
			return 'Administration';
		case 'resources':
			return 'Resources';
		default:
			return label;
	}
}
