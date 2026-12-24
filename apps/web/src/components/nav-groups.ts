import {
	RiAncientGateLine,
	RiArticleLine,
	RiBookOpenLine,
	RiCalendarEventLine,
	RiCodeSSlashLine,
	RiDashboardLine,
	RiExternalLinkLine,
	RiFolderImageLine,
	RiGalleryLine,
	RiGroupLine,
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
				title: 'Collections',
				url: '/admin/collections',
				icon: RiFolderImageLine,
				badge: 'Soon',
				disabled: true
			},
			{
				title: 'Artifacts',
				url: '/admin/artifacts',
				icon: RiAncientGateLine,
				badge: 'Soon',
				disabled: true
			},
			{
				title: 'Exhibitions',
				url: '/admin/exhibitions',
				icon: RiGalleryLine,
				badge: 'Soon',
				disabled: true
			},
			{
				title: 'Articles',
				url: '/admin/articles',
				icon: RiArticleLine,
				badge: 'Soon',
				disabled: true
			},
			{
				title: 'Events',
				url: '/admin/events',
				icon: RiCalendarEventLine,
				badge: 'Soon',
				disabled: true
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
		case 'administration':
			return 'Administration';
		case 'resources':
			return 'Resources';
		default:
			return label;
	}
}
