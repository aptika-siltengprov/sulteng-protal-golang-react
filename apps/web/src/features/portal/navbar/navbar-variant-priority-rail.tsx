import {
	RiArrowDownSLine,
	RiArrowRightSLine,
	RiArrowRightUpLine,
	RiCloseLine,
	RiMenuLine,
	RiMoreLine
} from '@remixicon/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { computeVisibleMenus, estimateItemWidthPx, type NavMenuItem } from '../model.nav-menu';

interface NavbarVariantPriorityRailProps {
	menus: ReadonlyArray<NavMenuItem>;
	activeHref: string;
	scrollProgress: number;
	mobileMenuOpen: boolean;
	onToggleMobileMenu: () => void;
	onNavigateHref: (href: string, label?: string) => void;
	onOpenRequestPage: () => void;
}

export function NavbarVariantPriorityRail({
	menus,
	activeHref,
	scrollProgress,
	mobileMenuOpen,
	onToggleMobileMenu,
	onNavigateHref,
	onOpenRequestPage
}: NavbarVariantPriorityRailProps) {
	const [openMenuId, setOpenMenuId] = useState<string | null>(null);
	const [overflowOpen, setOverflowOpen] = useState(false);
	const [expandedOverflowId, setExpandedOverflowId] = useState<string | null>(null);
	const [navWidth, setNavWidth] = useState(860);
	const [indicatorStyle, setIndicatorStyle] = useState<{
		x: number;
		width: number;
		visible: boolean;
	}>({ x: 0, width: 0, visible: false });

	const headerRef = useRef<HTMLElement>(null);
	const navContainerRef = useRef<HTMLDivElement>(null);
	const itemRefs = useRef<Record<string, HTMLElement | null>>({});
	const closeTimerRef = useRef<number | null>(null);
	const hoverOpenedAtRef = useRef<{ id: string; at: number } | null>(null);

	const visibleMenus = useMemo(() => menus.filter((m) => m.visible), [menus]);
	const estimatedWidths = useMemo(
		() => visibleMenus.map((m) => estimateItemWidthPx(m)),
		[visibleMenus]
	);

	const partition = useMemo(
		() => computeVisibleMenus(visibleMenus, estimatedWidths, navWidth, 12, 118),
		[visibleMenus, estimatedWidths, navWidth]
	);

	const activeOpenMenu = useMemo(
		() => visibleMenus.find((m) => m.id === openMenuId) ?? null,
		[visibleMenus, openMenuId]
	);

	useEffect(() => {
		const el = navContainerRef.current;
		if (!el || typeof ResizeObserver === 'undefined') return;

		const update = () => {
			if (el.clientWidth > 0) {
				setNavWidth(el.clientWidth);
			}
		};
		update();

		const observer = new ResizeObserver(update);
		observer.observe(el);
		return () => observer.disconnect();
	}, []);

	useEffect(() => {
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				setOpenMenuId(null);
				setOverflowOpen(false);
			}
		};
		const onPointerDown = (event: MouseEvent) => {
			if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
				setOpenMenuId(null);
				setOverflowOpen(false);
			}
		};
		window.addEventListener('keydown', onKeyDown);
		document.addEventListener('mousedown', onPointerDown);
		return () => {
			window.removeEventListener('keydown', onKeyDown);
			document.removeEventListener('mousedown', onPointerDown);
		};
	}, []);

	const cancelScheduledClose = () => {
		if (closeTimerRef.current !== null) {
			window.clearTimeout(closeTimerRef.current);
			closeTimerRef.current = null;
		}
	};

	const scheduleClose = () => {
		cancelScheduledClose();
		closeTimerRef.current = window.setTimeout(() => {
			setOpenMenuId(null);
			setOverflowOpen(false);
			setIndicatorStyle((prev) => ({ ...prev, visible: false }));
		}, 170);
	};

	const moveIndicatorTo = (key: string) => {
		const target = itemRefs.current[key];
		const container = navContainerRef.current;
		if (!target || !container) return;
		const targetRect = target.getBoundingClientRect();
		const containerRect = container.getBoundingClientRect();
		setIndicatorStyle({
			x: targetRect.left - containerRect.left,
			width: targetRect.width,
			visible: true
		});
	};

	const handleLinkAction = (href: string, label?: string) => {
		setOpenMenuId(null);
		setOverflowOpen(false);
		onNavigateHref(href, label);
	};

	return (
		<header
			ref={headerRef}
			data-testid="navbar-variant-priority-rail"
			onMouseLeave={scheduleClose}
			onMouseEnter={cancelScheduledClose}
			className="bg-portal-bg/92 sticky top-0 z-40 border-b border-white/10 backdrop-blur-xl"
		>
			<div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-6 px-6 lg:px-10">
				<a
					href="/"
					onClick={(e) => {
						e.preventDefault();
						handleLinkAction('/', 'Beranda');
					}}
					aria-current={activeHref === '/' ? 'page' : undefined}
					className="font-display text-portal-fg focus-visible:outline-portal-accent shrink-0 text-lg font-bold tracking-[-0.03em] whitespace-nowrap transition-colors duration-150 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4"
				>
					sultengprov.go.id
				</a>

				<div
					ref={navContainerRef}
					className="relative hidden h-9 flex-1 items-center justify-center md:flex"
				>
					<div
						aria-hidden="true"
						className="pointer-events-none absolute top-0 left-0 h-9 border border-white/12 bg-white/[0.06] transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]"
						style={{
							width: Math.max(indicatorStyle.width, 1),
							opacity: indicatorStyle.visible ? 1 : 0,
							transform: `translate3d(${indicatorStyle.x}px, 0, 0)`
						}}
					/>

					<nav aria-label="Navigasi portal utama" className="relative flex items-center gap-3">
						{partition.visible.map((menu) => {
							const isCurrent = activeHref === menu.href;
							const isOpen = openMenuId === menu.id;
							const isExpandable = menu.type !== 'link';

							return (
								<div
									key={menu.id}
									ref={(node) => {
										itemRefs.current[menu.id] = node;
									}}
									onMouseEnter={() => {
										cancelScheduledClose();
										moveIndicatorTo(menu.id);
										setOverflowOpen(false);
										if (isExpandable) {
											if (openMenuId !== menu.id) {
												hoverOpenedAtRef.current = { id: menu.id, at: Date.now() };
											}
											setOpenMenuId(menu.id);
										} else {
											setOpenMenuId(null);
										}
									}}
									className="relative"
								>
									{isExpandable ? (
										<button
											type="button"
											aria-current={isCurrent ? 'page' : undefined}
											aria-expanded={isOpen}
											aria-haspopup="true"
											onClick={() => {
												setOverflowOpen(false);
												const justHoverOpened =
													hoverOpenedAtRef.current?.id === menu.id &&
													Date.now() - hoverOpenedAtRef.current.at < 350;
												if (justHoverOpened) {
													hoverOpenedAtRef.current = null;
													setOpenMenuId(menu.id);
												} else {
													setOpenMenuId((prev) => (prev === menu.id ? null : menu.id));
												}
												moveIndicatorTo(menu.id);
											}}
											className={`group focus-visible:outline-portal-accent relative inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 px-2.5 text-sm font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 ${
												isOpen || isCurrent
													? 'text-portal-fg'
													: 'text-portal-fg-muted hover:text-portal-fg'
											}`}
										>
											<span>{menu.label}</span>
											<RiArrowDownSLine
												className={`h-3.5 w-3.5 transition-transform duration-200 ${
													isOpen ? 'text-portal-accent rotate-180' : 'text-portal-muted'
												}`}
												aria-hidden="true"
											/>
											<span
												aria-hidden="true"
												className={`bg-portal-accent absolute inset-x-2.5 bottom-0 h-[2px] origin-left transition-transform duration-200 ${
													isOpen || isCurrent ? 'scale-x-100' : 'scale-x-0'
												}`}
											/>
										</button>
									) : (
										<a
											href={menu.href}
											onClick={(e) => {
												e.preventDefault();
												handleLinkAction(menu.href, menu.label);
											}}
											aria-current={isCurrent ? 'page' : undefined}
											className={`focus-visible:outline-portal-accent relative inline-flex h-9 shrink-0 items-center px-2.5 text-sm font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 ${
												isCurrent ? 'text-portal-fg' : 'text-portal-fg-muted hover:text-portal-fg'
											}`}
										>
											<span>{menu.label}</span>
											<span
												aria-hidden="true"
												className={`bg-portal-accent absolute inset-x-2.5 bottom-0 h-[2px] origin-left transition-transform duration-200 ${
													isCurrent ? 'scale-x-100' : 'scale-x-0'
												}`}
											/>
										</a>
									)}
								</div>
							);
						})}

						{partition.overflow.length > 0 && (
							<div
								ref={(node) => {
									itemRefs.current['__overflow__'] = node;
								}}
								onMouseEnter={() => {
									cancelScheduledClose();
									moveIndicatorTo('__overflow__');
									setOpenMenuId(null);
									setOverflowOpen(true);
								}}
								className="relative"
							>
								<button
									type="button"
									aria-expanded={overflowOpen}
									aria-haspopup="true"
									onClick={() => {
										setOpenMenuId(null);
										setOverflowOpen((prev) => !prev);
										moveIndicatorTo('__overflow__');
									}}
									className={`inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border px-2.5 text-xs font-semibold whitespace-nowrap transition-colors duration-150 ${
										overflowOpen
											? 'border-portal-accent bg-portal-accent/15 text-portal-fg'
											: 'bg-portal-elevated text-portal-fg border-white/15 hover:border-white/35'
									}`}
								>
									<RiMoreLine className="text-portal-accent h-3.5 w-3.5" aria-hidden="true" />
									<span className="tabular-nums">Lainnya +{partition.overflow.length}</span>
								</button>
							</div>
						)}
					</nav>
				</div>

				<div className="flex shrink-0 items-center gap-3">
					<button
						type="button"
						onClick={onOpenRequestPage}
						aria-current={activeHref === '/ppid' ? 'page' : undefined}
						className={`focus-visible:outline-portal-fg inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 px-4 text-xs font-semibold tracking-wide whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 ${
							activeHref === '/ppid'
								? 'bg-portal-fg text-portal-bg'
								: 'bg-portal-accent text-portal-bg hover:bg-portal-accent-hover'
						}`}
					>
						<span>Lapor &amp; PPID</span>
						<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
					</button>

					<button
						type="button"
						aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
						aria-expanded={mobileMenuOpen}
						aria-controls="portal-mobile-nav"
						onClick={onToggleMobileMenu}
						className="text-portal-fg inline-flex h-11 w-11 cursor-pointer items-center justify-center border border-white/15 transition-colors hover:border-white/35 md:hidden"
					>
						{mobileMenuOpen ? (
							<RiCloseLine className="h-5 w-5" aria-hidden="true" />
						) : (
							<RiMenuLine className="h-5 w-5" aria-hidden="true" />
						)}
					</button>
				</div>
			</div>

			<div
				aria-hidden="true"
				data-testid="portal-scroll-progress-bar"
				className="bg-portal-accent h-[2px] w-full origin-left"
				style={{ transform: `scaleX(${scrollProgress})` }}
			/>

			{activeOpenMenu && (
				<div
					key={activeOpenMenu.id}
					role="region"
					aria-label={`Panel menu ${activeOpenMenu.label}`}
					className="nav-panel-enter bg-portal-surface/98 absolute inset-x-0 top-full z-50 hidden border-b border-white/15 shadow-2xl shadow-black/75 backdrop-blur-2xl md:block"
				>
					<div className="mx-auto max-h-[calc(100vh-5rem)] max-w-[1440px] overflow-y-auto px-6 py-7 lg:px-10">
						{activeOpenMenu.type === 'mega' ? (
							<div className="grid grid-cols-12 gap-8">
								<div
									className={`grid gap-8 ${
										activeOpenMenu.spotlight ? 'col-span-8' : 'col-span-12'
									} ${
										(activeOpenMenu.columns?.length ?? 1) >= 3
											? 'grid-cols-3'
											: (activeOpenMenu.columns?.length ?? 1) === 2
												? 'grid-cols-2'
												: 'grid-cols-1'
									}`}
								>
									{(activeOpenMenu.columns ?? []).map((col, colIndex) => (
										<div
											key={col.id}
											style={{ animationDelay: `${colIndex * 45}ms` }}
											className="nav-item-stagger space-y-4"
										>
											<p className="text-portal-accent border-b border-white/10 pb-2 font-mono text-[11px] font-medium">
												{col.title}
											</p>
											<ul className="space-y-3">
												{col.items.map((item) => (
													<li key={item.id} className="space-y-1.5">
														<a
															href={item.href}
															onClick={(e) => {
																e.preventDefault();
																handleLinkAction(item.href, item.label);
															}}
															className="group block py-0.5 transition-colors"
														>
															<span className="text-portal-fg group-hover:text-portal-accent inline-flex items-center gap-1.5 text-sm font-semibold transition-colors">
																<span>{item.label}</span>
																<RiArrowRightUpLine
																	className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition-[transform,opacity] duration-150 group-hover:translate-x-0 group-hover:opacity-100"
																	aria-hidden="true"
																/>
															</span>
															{item.description && (
																<span className="text-portal-muted mt-0.5 block text-xs leading-relaxed">
																	{item.description}
																</span>
															)}
														</a>
														{item.children && item.children.length > 0 && (
															<ul className="space-y-1 border-l border-white/10 pl-3">
																{item.children.map((nest) => (
																	<li key={nest.id}>
																		<a
																			href={nest.href}
																			onClick={(e) => {
																				e.preventDefault();
																				handleLinkAction(nest.href, nest.label);
																			}}
																			className="text-portal-fg-muted hover:text-portal-accent inline-flex items-center gap-1.5 py-0.5 text-xs transition-colors"
																		>
																			<RiArrowRightSLine
																				className="text-portal-accent h-3 w-3"
																				aria-hidden="true"
																			/>
																			<span>{nest.label}</span>
																		</a>
																	</li>
																))}
															</ul>
														)}
													</li>
												))}
											</ul>
										</div>
									))}
								</div>

								{activeOpenMenu.spotlight && (
									<div className="nav-item-stagger bg-portal-elevated col-span-4 flex flex-col justify-between border border-white/10 p-6">
										<div className="space-y-3">
											<p className="text-portal-accent font-mono text-[11px]">
												{activeOpenMenu.spotlight.kicker}
											</p>
											<h3 className="font-display text-portal-fg text-xl leading-snug font-bold">
												{activeOpenMenu.spotlight.title}
											</h3>
											<p className="text-portal-fg-muted text-sm leading-relaxed">
												{activeOpenMenu.spotlight.description}
											</p>
										</div>
										<div className="mt-6 border-t border-white/10 pt-4">
											<a
												href={activeOpenMenu.spotlight.href}
												onClick={(e) => {
													e.preventDefault();
													handleLinkAction(
														activeOpenMenu.spotlight!.href,
														activeOpenMenu.spotlight!.ctaLabel
													);
												}}
												className="group text-portal-fg hover:text-portal-accent inline-flex items-center gap-2 text-xs font-semibold transition-colors"
											>
												<span>{activeOpenMenu.spotlight.ctaLabel}</span>
												<RiArrowRightUpLine
													className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
													aria-hidden="true"
												/>
											</a>
										</div>
									</div>
								)}
							</div>
						) : (
							<div className="grid grid-cols-12 gap-8">
								<div className="col-span-4 space-y-2 border-r border-white/10 pr-6">
									<p className="text-portal-accent font-mono text-[11px]">Sub-Menu Bagian</p>
									<h3 className="font-display text-portal-fg text-xl font-bold">
										{activeOpenMenu.label}
									</h3>
									{activeOpenMenu.description && (
										<p className="text-portal-muted text-sm leading-relaxed">
											{activeOpenMenu.description}
										</p>
									)}
									<a
										href={activeOpenMenu.href}
										onClick={(e) => {
											e.preventDefault();
											handleLinkAction(activeOpenMenu.href, activeOpenMenu.label);
										}}
										className="text-portal-accent hover:text-portal-accent-hover inline-flex items-center gap-1.5 pt-2 text-xs font-semibold"
									>
										<span>Lihat halaman utama {activeOpenMenu.label}</span>
										<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
									</a>
								</div>
								<div className="col-span-8 grid grid-cols-2 gap-5">
									{(activeOpenMenu.items ?? []).map((sub, idx) => (
										<div
											key={sub.id}
											style={{ animationDelay: `${idx * 40}ms` }}
											className="nav-item-stagger bg-portal-elevated space-y-2 border border-white/10 p-4 transition-colors hover:border-white/25"
										>
											<a
												href={sub.href}
												onClick={(e) => {
													e.preventDefault();
													handleLinkAction(sub.href, sub.label);
												}}
												className="group block"
											>
												<div className="flex items-center justify-between gap-2">
													<span className="text-portal-fg group-hover:text-portal-accent text-sm font-semibold">
														{sub.label}
													</span>
													<RiArrowRightUpLine
														className="text-portal-muted group-hover:text-portal-accent h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
														aria-hidden="true"
													/>
												</div>
												{sub.description && (
													<p className="text-portal-muted mt-1 text-xs leading-relaxed">
														{sub.description}
													</p>
												)}
											</a>
											{sub.children && sub.children.length > 0 && (
												<div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-white/10 pt-2">
													{sub.children.map((nest) => (
														<a
															key={nest.id}
															href={nest.href}
															onClick={(e) => {
																e.preventDefault();
																handleLinkAction(nest.href, nest.label);
															}}
															className="text-portal-fg-muted hover:text-portal-accent text-xs"
														>
															→ {nest.label}
														</a>
													))}
												</div>
											)}
										</div>
									))}
								</div>
							</div>
						)}
					</div>
				</div>
			)}

			{overflowOpen && partition.overflow.length > 0 && (
				<div
					role="region"
					aria-label="Menu tambahan Priority Plus"
					className="nav-panel-enter bg-portal-surface/98 absolute inset-x-0 top-full z-50 hidden border-b border-white/15 shadow-2xl shadow-black/75 backdrop-blur-2xl md:block"
				>
					<div className="mx-auto max-h-[calc(100vh-5rem)] max-w-[1440px] overflow-y-auto px-6 py-6 lg:px-10">
						<div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
							<p className="text-portal-fg-muted font-mono text-xs">
								Menu Lainnya ({partition.overflow.length} kanal tambahan otomatis disesuaikan dengan
								lebar layar)
							</p>
							<button
								type="button"
								onClick={() => setOverflowOpen(false)}
								className="text-portal-muted hover:text-portal-fg cursor-pointer text-xs"
							>
								Tutup
							</button>
						</div>
						<div className="grid grid-cols-3 gap-5">
							{partition.overflow.map((item, idx) => {
								const subCount =
									item.type === 'mega'
										? (item.columns ?? []).reduce((acc, c) => acc + c.items.length, 0)
										: (item.items?.length ?? 0);
								const isExpanded = expandedOverflowId === item.id;

								return (
									<div
										key={item.id}
										style={{ animationDelay: `${idx * 40}ms` }}
										className="nav-item-stagger bg-portal-elevated border border-white/10 p-4"
									>
										<div className="flex items-start justify-between gap-2">
											<a
												href={item.href}
												onClick={(e) => {
													e.preventDefault();
													handleLinkAction(item.href, item.label);
												}}
												className="group flex-1"
											>
												<p className="font-display text-portal-fg group-hover:text-portal-accent text-base font-semibold">
													{item.label}
												</p>
												{item.description && (
													<p className="text-portal-muted mt-1 text-xs leading-relaxed">
														{item.description}
													</p>
												)}
											</a>
											{subCount > 0 && (
												<button
													type="button"
													onClick={() =>
														setExpandedOverflowId((prev) => (prev === item.id ? null : item.id))
													}
													aria-expanded={isExpanded}
													className="text-portal-fg-muted hover:border-portal-accent hover:text-portal-fg inline-flex h-7 cursor-pointer items-center gap-1 border border-white/15 px-2 font-mono text-[11px]"
												>
													<span className="tabular-nums">{subCount}</span>
													<RiArrowDownSLine
														className={`h-3 w-3 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
														aria-hidden="true"
													/>
												</button>
											)}
										</div>

										{isExpanded && subCount > 0 && (
											<div className="mt-3 space-y-1.5 border-t border-white/10 pt-3">
												{item.type === 'dropdown' &&
													(item.items ?? []).map((sub) => (
														<a
															key={sub.id}
															href={sub.href}
															onClick={(e) => {
																e.preventDefault();
																handleLinkAction(sub.href, sub.label);
															}}
															className="text-portal-fg-secondary hover:text-portal-accent flex items-center justify-between py-1 text-xs"
														>
															<span>{sub.label}</span>
															<RiArrowRightUpLine className="h-3 w-3" aria-hidden="true" />
														</a>
													))}
												{item.type === 'mega' &&
													(item.columns ?? []).map((col) => (
														<div key={col.id} className="space-y-1">
															<p className="text-portal-accent font-mono text-[10px]">
																{col.title}
															</p>
															{col.items.map((sub) => (
																<a
																	key={sub.id}
																	href={sub.href}
																	onClick={(e) => {
																		e.preventDefault();
																		handleLinkAction(sub.href, sub.label);
																	}}
																	className="text-portal-fg-secondary hover:text-portal-accent flex items-center justify-between py-0.5 text-xs"
																>
																	<span>{sub.label}</span>
																	<RiArrowRightUpLine className="h-3 w-3" aria-hidden="true" />
																</a>
															))}
														</div>
													))}
											</div>
										)}
									</div>
								);
							})}
						</div>
					</div>
				</div>
			)}
		</header>
	);
}
