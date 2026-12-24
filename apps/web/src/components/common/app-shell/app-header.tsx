import { RiSeparator, RiStackFill } from '@remixicon/react';
import { Link, useMatches } from '@tanstack/react-router';
import { Fragment } from 'react';
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator
} from '@/components/ui/breadcrumb';
import { Separator } from '@/components/ui/separator';
import { useSidebar } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';
import { HeaderActionsSlot } from './header-actions-context';

declare module '@tanstack/react-router' {
	interface StaticDataRouteOption {
		breadcrumb?: string;
		title?: string;
		description?: string;
	}
}

interface RouteHeaderData {
	breadcrumbLabel?: string;
	headerTitle?: string;
	headerDescription?: string;
}

export function AppHeader() {
	const { open, openMobile, isMobile, toggleSidebar } = useSidebar();
	const isOpen = isMobile ? openMobile : open;
	const matches = useMatches();
	const routes = matches.map(({ id, pathname, staticData, loaderData }) => {
		const data = loaderData as RouteHeaderData | undefined;
		return {
			id,
			pathname,
			label: data?.breadcrumbLabel ?? staticData.breadcrumb,
			title: data?.headerTitle ?? staticData.title,
			description: data?.headerDescription ?? staticData.description
		};
	});
	const crumbs = routes.filter((route) => route.label);
	const active = routes
		.slice()
		.reverse()
		.find((route) => route.title || route.description);

	return (
		<header className="bg-background flex h-16 shrink-0 items-center justify-between gap-2 border-b px-3 sm:px-4">
			<div className="flex min-w-0 grow items-center">
				<button
					type="button"
					data-sidebar="trigger"
					data-slot="sidebar-trigger"
					aria-expanded={isOpen}
					onClick={toggleSidebar}
					className="relative size-9 shrink-0 cursor-pointer p-0 sm:mr-4"
				>
					<img
						src="/cat-logo-open.svg"
						alt=""
						aria-hidden="true"
						className={cn(
							'absolute inset-0 size-full object-contain transition-all duration-200 ease-in-out',
							isOpen ? 'scale-100 opacity-100' : 'scale-90 opacity-0'
						)}
					/>
					<img
						src="/cat-logo.svg"
						alt=""
						aria-hidden="true"
						className={cn(
							'absolute inset-0 size-full object-contain transition-all duration-200 ease-in-out',
							isOpen ? 'scale-90 opacity-0' : 'scale-100 opacity-100'
						)}
					/>
					<span className="sr-only">Toggle Sidebar</span>
				</button>
				<Separator orientation="vertical" className="hidden h-16 sm:block" />
				<div className="flex min-w-0 flex-col justify-center gap-0.5 pl-2 sm:pl-4">
					{crumbs.length > 0 && (
						<Breadcrumb className="hidden sm:block">
							<BreadcrumbList className="flex-nowrap text-xs">
								<BreadcrumbItem>
									<RiStackFill className="size-3 opacity-60" aria-hidden="true" />
								</BreadcrumbItem>
								{crumbs.map(({ id, pathname, label }, index) => (
									<Fragment key={id}>
										{index > 0 && <BreadcrumbSeparator className="hidden md:block" />}
										{index === crumbs.length - 1 ? (
											<BreadcrumbItem className="min-w-0">
												<BreadcrumbPage className="text-muted-foreground truncate">
													{label}
												</BreadcrumbPage>
											</BreadcrumbItem>
										) : (
											<BreadcrumbItem className="hidden min-w-0 md:flex">
												<BreadcrumbLink className="truncate" render={<Link to={pathname} />}>
													{label}
												</BreadcrumbLink>
											</BreadcrumbItem>
										)}
									</Fragment>
								))}
							</BreadcrumbList>
						</Breadcrumb>
					)}
					<div className="flex min-w-0 items-center gap-2">
						{active?.title && (
							<h1 className="truncate text-sm leading-tight font-bold tracking-wide md:text-base">
								{active.title}
							</h1>
						)}
						{active?.description && (
							<>
								{active.title && (
									<RiSeparator className="hidden size-4 shrink-0 lg:block" aria-hidden="true" />
								)}
								<p className="text-muted-foreground hidden max-w-xl truncate text-xs lg:inline">
									{active.description}
								</p>
							</>
						)}
					</div>
				</div>
			</div>
			<HeaderActionsSlot className="flex shrink-0 items-center gap-1 empty:hidden" />
		</header>
	);
}
