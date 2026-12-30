import {
	RiArrowRightSLine,
	RiArrowRightUpLine,
	RiCloseLine,
	RiMenuLine,
	RiSearchLine
} from '@remixicon/react';
import { useEffect, useMemo, useState } from 'react';
import {
	filterMenuTree,
	isExternalUrl,
	type NavCta,
	type NavMenuItem
} from '@/features/navigation';
import { isNavHrefActive, PortalNavLink } from './portal-nav-link';

interface NavbarVariantEditorialIndexProps {
	menus: ReadonlyArray<NavMenuItem>;
	cta: NavCta;
	activeHref: string;
	scrollProgress: number;
	mobileMenuOpen: boolean;
	previewMode?: boolean;
	onToggleMobileMenu: () => void;
	onNavigateHref: (href: string) => void;
}

export function NavbarVariantEditorialIndex({
	menus,
	cta,
	activeHref,
	scrollProgress,
	mobileMenuOpen,
	previewMode = false,
	onToggleMobileMenu,
	onNavigateHref
}: NavbarVariantEditorialIndexProps) {
	const [overlayOpen, setOverlayOpen] = useState(false);
	const [selectedMenuId, setSelectedMenuId] = useState<string | null>(null);
	const [query, setQuery] = useState('');

	const visibleMenus = useMemo(() => menus.filter((m) => m.visible), [menus]);
	const quickTopMenus = useMemo(() => visibleMenus.slice(0, 4), [visibleMenus]);

	const activeDetailMenu = useMemo(
		() => visibleMenus.find((m) => m.id === selectedMenuId) ?? visibleMenus[0] ?? null,
		[visibleMenus, selectedMenuId]
	);

	const searchHits = useMemo(
		() => (query.trim() ? filterMenuTree(visibleMenus, query) : []),
		[visibleMenus, query]
	);

	useEffect(() => {
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				setOverlayOpen(false);
			}
		};
		window.addEventListener('keydown', onKeyDown);
		return () => window.removeEventListener('keydown', onKeyDown);
	}, []);

	const openIndexFor = (menuId?: string) => {
		if (menuId) {
			setSelectedMenuId(menuId);
		} else if (!selectedMenuId && visibleMenus.length > 0) {
			setSelectedMenuId(visibleMenus[0]?.id ?? null);
		}
		setOverlayOpen(true);
	};

	const handleGo = (href: string) => {
		setOverlayOpen(false);
		setQuery('');
		onNavigateHref(href);
	};

	const isCtaActive = isNavHrefActive(activeHref, cta.href);

	return (
		<>
			<header
				data-testid="navbar-variant-editorial-index"
				className={`bg-portal-bg/95 ${previewMode ? 'relative' : 'sticky top-0'} z-40 border-b border-white/10 backdrop-blur-xl`}
			>
				<div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-6 px-6 @min-[1024px]:px-10">
					<div className="flex shrink-0 items-center gap-6">
						<a
							href="/"
							onClick={(e) => {
								e.preventDefault();
								handleGo('/');
							}}
							aria-current={activeHref === '/' ? 'page' : undefined}
							className="font-display text-portal-fg shrink-0 text-lg font-bold tracking-[-0.03em] whitespace-nowrap transition-colors hover:text-white"
						>
							sultengprov.go.id
						</a>

						<button
							type="button"
							aria-expanded={overlayOpen}
							aria-controls="editorial-master-index"
							onClick={() => (overlayOpen ? setOverlayOpen(false) : openIndexFor())}
							className={`hidden h-10 shrink-0 cursor-pointer items-center gap-2.5 border px-3.5 text-xs font-semibold whitespace-nowrap transition-colors @min-[768px]:inline-flex ${
								overlayOpen
									? 'border-portal-accent bg-portal-accent text-portal-bg'
									: 'bg-portal-elevated text-portal-fg hover:border-portal-accent border-white/15'
							}`}
						>
							<span className="relative flex h-3 w-4 flex-col justify-between" aria-hidden="true">
								<span
									className={`block h-[1.5px] w-full bg-current transition-transform duration-200 ${
										overlayOpen ? 'translate-y-[5px] rotate-45' : ''
									}`}
								/>
								<span
									className={`block h-[1.5px] w-full bg-current transition-transform duration-200 ${
										overlayOpen ? '-translate-y-[5px] -rotate-45' : ''
									}`}
								/>
							</span>
							<span className="tabular-nums">
								{overlayOpen ? 'Tutup Indeks' : `Indeks Menu (${visibleMenus.length})`}
							</span>
						</button>
					</div>

					<nav
						aria-label="Navigasi portal utama"
						className="hidden items-center gap-7 @min-[1024px]:flex"
					>
						{quickTopMenus.map((menu, idx) => {
							const isCurrent = activeHref === menu.href;
							if (menu.type === 'link' && isExternalUrl(menu.href)) {
								return (
									<PortalNavLink
										key={menu.id}
										href={menu.href}
										onNavigateHref={handleGo}
										className={`group inline-flex shrink-0 cursor-pointer items-baseline gap-2 py-1 text-sm font-medium whitespace-nowrap transition-colors ${
											isCurrent ? 'text-portal-fg' : 'text-portal-muted hover:text-portal-fg'
										}`}
									>
										<span className="text-portal-accent font-mono text-[10px] tabular-nums">
											0{idx + 1}
										</span>
										<span>{menu.label}</span>
									</PortalNavLink>
								);
							}
							return (
								<button
									key={menu.id}
									type="button"
									aria-current={isCurrent ? 'page' : undefined}
									onClick={() => {
										if (menu.type === 'link') {
											handleGo(menu.href);
										} else {
											openIndexFor(menu.id);
										}
									}}
									className={`group inline-flex shrink-0 cursor-pointer items-baseline gap-2 py-1 text-sm font-medium whitespace-nowrap transition-colors ${
										isCurrent ? 'text-portal-fg' : 'text-portal-muted hover:text-portal-fg'
									}`}
								>
									<span className="text-portal-accent font-mono text-[10px] tabular-nums">
										0{idx + 1}
									</span>
									<span>{menu.label}</span>
								</button>
							);
						})}
					</nav>

					<div className="flex shrink-0 items-center gap-3">
						{cta.visible && (
							<PortalNavLink
								href={cta.href}
								onNavigateHref={handleGo}
								ariaCurrent={isCtaActive ? 'page' : undefined}
								className={`inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 px-4 text-xs font-semibold tracking-wide whitespace-nowrap transition-colors ${
									isCtaActive
										? 'bg-portal-fg text-portal-bg'
										: 'bg-portal-accent text-portal-bg hover:bg-portal-accent-hover'
								}`}
							>
								<span>{cta.label}</span>
								<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
							</PortalNavLink>
						)}

						<button
							type="button"
							aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
							aria-expanded={mobileMenuOpen}
							aria-controls="portal-mobile-nav"
							onClick={onToggleMobileMenu}
							className="text-portal-fg inline-flex h-11 w-11 cursor-pointer items-center justify-center border border-white/15 @min-[768px]:hidden"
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
			</header>

			{overlayOpen && (
				<div
					id="editorial-master-index"
					role="dialog"
					aria-modal="true"
					aria-label="Indeks master navigasi portal"
					className={`nav-overlay-enter bg-portal-bg/98 ${previewMode ? 'absolute' : 'fixed'} inset-x-0 top-16 bottom-0 z-50 hidden flex-col backdrop-blur-2xl @min-[768px]:flex`}
				>
					<div className="border-b border-white/10">
						<div className="mx-auto flex max-w-[1440px] items-center justify-between gap-6 px-6 py-4 @min-[1024px]:px-10">
							<div className="relative max-w-xl flex-1">
								<RiSearchLine
									className="text-portal-accent pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2"
									aria-hidden="true"
								/>
								<input
									autoFocus
									type="search"
									value={query}
									onChange={(e) => setQuery(e.target.value)}
									placeholder={`Telusuri ${visibleMenus.length} menu utama, kolom mega-menu & sub-menu...`}
									className="bg-portal-elevated text-portal-fg placeholder:text-portal-subtle focus:border-portal-accent h-11 w-full border border-white/15 pr-4 pl-10 text-sm focus:outline-none"
								/>
							</div>

							<div className="flex items-center gap-4">
								<span className="text-portal-muted font-mono text-xs tabular-nums">
									Total {visibleMenus.length} kanal aktif · Tekan Esc untuk menutup
								</span>
								<button
									type="button"
									onClick={() => setOverlayOpen(false)}
									aria-label="Tutup indeks penuh"
									className="text-portal-fg hover:border-portal-accent inline-flex h-10 cursor-pointer items-center gap-1.5 border border-white/15 px-3.5 text-xs font-semibold"
								>
									<RiCloseLine className="h-4 w-4" aria-hidden="true" />
									<span>Tutup</span>
								</button>
							</div>
						</div>
					</div>

					<div className="mx-auto flex w-full max-w-[1440px] flex-1 overflow-hidden px-6 @min-[1024px]:px-10">
						{query.trim() ? (
							<div className="w-full overflow-y-auto py-8">
								<p className="text-portal-muted mb-5 font-mono text-xs">
									Hasil pencarian untuk &ldquo;{query}&rdquo; ({searchHits.length})
								</p>
								{searchHits.length === 0 ? (
									<p className="text-portal-muted py-12 text-center text-base">
										Tidak ada tautan yang cocok. Coba kata kunci lain seperti Layanan, APBD, atau
										Profil.
									</p>
								) : (
									<div className="grid grid-cols-3 gap-4">
										{searchHits.map((hit) => (
											<PortalNavLink
												key={hit.id}
												href={hit.href}
												onNavigateHref={handleGo}
												className="group bg-portal-elevated hover:border-portal-accent block cursor-pointer border border-white/10 p-4 text-left transition-colors"
											>
												<p className="text-portal-muted font-mono text-[11px]">{hit.path}</p>
												<div className="mt-1 flex items-center justify-between gap-2">
													<span className="font-display text-portal-fg group-hover:text-portal-accent text-base font-semibold">
														{hit.label}
													</span>
													<RiArrowRightUpLine
														className="text-portal-accent h-4 w-4 shrink-0"
														aria-hidden="true"
													/>
												</div>
												{hit.description && (
													<p className="text-portal-muted mt-1.5 text-xs">{hit.description}</p>
												)}
											</PortalNavLink>
										))}
									</div>
								)}
							</div>
						) : (
							<div className="grid w-full grid-cols-12">
								<div className="col-span-4 overflow-y-auto border-r border-white/10 py-6 pr-6">
									<p className="text-portal-muted mb-3 font-mono text-[11px]">Daftar Kanal Utama</p>
									<div className="divide-y divide-white/10">
										{visibleMenus.map((menu, idx) => {
											const isSelected = activeDetailMenu?.id === menu.id;
											const childCount =
												menu.type === 'mega'
													? (menu.columns ?? []).reduce((sum, c) => sum + c.items.length, 0)
													: (menu.items?.length ?? 0);

											const rowClassName = `group flex w-full cursor-pointer items-center justify-between py-3.5 text-left transition-colors ${
												isSelected ? 'text-portal-fg' : 'text-portal-muted hover:text-portal-fg'
											}`;
											const rowContent = (
												<>
													<div className="flex min-w-0 items-baseline gap-3.5">
														<span
															className={`font-mono text-xs tabular-nums ${
																isSelected ? 'text-portal-accent' : 'text-portal-dim'
															}`}
														>
															{String(idx + 1).padStart(2, '0')}.
														</span>
														<span className="font-display truncate text-xl font-bold tracking-[-0.02em]">
															{menu.label}
														</span>
													</div>
													<div className="flex shrink-0 items-center gap-2">
														{childCount > 0 && (
															<span className="text-portal-subtle font-mono text-[11px] tabular-nums">
																{childCount}
															</span>
														)}
														<RiArrowRightSLine
															className={`h-4 w-4 transition-transform duration-150 ${
																isSelected
																	? 'text-portal-accent translate-x-1'
																	: 'text-portal-dim group-hover:translate-x-0.5'
															}`}
															aria-hidden="true"
														/>
													</div>
												</>
											);

											if (menu.type === 'link') {
												return (
													<div key={menu.id} onMouseEnter={() => setSelectedMenuId(menu.id)}>
														<PortalNavLink
															href={menu.href}
															onNavigateHref={handleGo}
															className={rowClassName}
														>
															{rowContent}
														</PortalNavLink>
													</div>
												);
											}

											return (
												<button
													key={menu.id}
													type="button"
													onMouseEnter={() => setSelectedMenuId(menu.id)}
													onClick={() => setSelectedMenuId(menu.id)}
													className={rowClassName}
												>
													{rowContent}
												</button>
											);
										})}
									</div>
								</div>

								<div className="col-span-8 overflow-y-auto py-8 pl-10">
									{activeDetailMenu && (
										<div key={activeDetailMenu.id} className="nav-item-stagger space-y-8">
											<div className="flex items-end justify-between gap-6 border-b border-white/10 pb-6">
												<div className="max-w-2xl space-y-2">
													<p className="text-portal-accent font-mono text-xs">
														{activeDetailMenu.type === 'mega'
															? 'Mega Menu Terstruktur'
															: activeDetailMenu.type === 'dropdown'
																? 'Kelompok Sub-Menu'
																: 'Tautan Langsung'}
													</p>
													<h2 className="font-display text-portal-fg text-3xl font-bold tracking-[-0.03em]">
														{activeDetailMenu.label}
													</h2>
													{activeDetailMenu.description && (
														<p className="text-portal-fg-muted text-sm leading-relaxed">
															{activeDetailMenu.description}
														</p>
													)}
												</div>
												<PortalNavLink
													href={activeDetailMenu.href}
													onNavigateHref={handleGo}
													className="bg-portal-fg text-portal-bg hover:bg-portal-accent inline-flex h-10 shrink-0 items-center gap-2 px-4 text-xs font-semibold transition-colors"
												>
													<span>Buka Halaman Utama</span>
													<RiArrowRightUpLine className="h-4 w-4" aria-hidden="true" />
												</PortalNavLink>
											</div>

											{activeDetailMenu.type === 'mega' && (
												<div className="space-y-8">
													<div
														className={`grid gap-8 ${
															(activeDetailMenu.columns?.length ?? 1) >= 3
																? 'grid-cols-3'
																: 'grid-cols-2'
														}`}
													>
														{(activeDetailMenu.columns ?? []).map((col) => (
															<div key={col.id} className="space-y-4">
																<p className="text-portal-accent border-b border-white/10 pb-2 font-mono text-xs">
																	{col.title}
																</p>
																<ul className="space-y-4">
																	{col.items.map((item) => (
																		<li key={item.id} className="space-y-1.5">
																			<PortalNavLink
																				href={item.href}
																				onNavigateHref={handleGo}
																				className="group block"
																			>
																				<span className="text-portal-fg group-hover:text-portal-accent inline-flex items-center gap-1.5 text-sm font-semibold">
																					<span>{item.label}</span>
																					<RiArrowRightUpLine
																						className="h-3.5 w-3.5 opacity-60 group-hover:opacity-100"
																						aria-hidden="true"
																					/>
																				</span>
																				{item.description && (
																					<p className="text-portal-muted mt-0.5 text-xs leading-relaxed">
																						{item.description}
																					</p>
																				)}
																			</PortalNavLink>
																			{item.children && item.children.length > 0 && (
																				<ul className="space-y-1 border-l border-white/10 pl-3">
																					{item.children.map((nest) => (
																						<li key={nest.id}>
																							<PortalNavLink
																								href={nest.href}
																								onNavigateHref={handleGo}
																								className="text-portal-fg-muted hover:text-portal-accent text-xs"
																							>
																								→ {nest.label}
																							</PortalNavLink>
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

													{activeDetailMenu.spotlight && (
														<div className="bg-portal-elevated flex items-center justify-between gap-6 border border-white/10 p-6">
															<div className="max-w-xl space-y-1.5">
																<p className="text-portal-accent font-mono text-[11px]">
																	{activeDetailMenu.spotlight.kicker}
																</p>
																<h3 className="font-display text-portal-fg text-lg font-bold">
																	{activeDetailMenu.spotlight.title}
																</h3>
																<p className="text-portal-fg-muted text-xs leading-relaxed">
																	{activeDetailMenu.spotlight.description}
																</p>
															</div>
															<PortalNavLink
																href={activeDetailMenu.spotlight.href}
																onNavigateHref={handleGo}
																className="bg-portal-accent text-portal-bg hover:bg-portal-accent-hover inline-flex h-10 shrink-0 items-center gap-1.5 px-4 text-xs font-semibold"
															>
																<span>{activeDetailMenu.spotlight.ctaLabel}</span>
																<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
															</PortalNavLink>
														</div>
													)}
												</div>
											)}

											{activeDetailMenu.type === 'dropdown' && (
												<div className="grid grid-cols-2 gap-5">
													{(activeDetailMenu.items ?? []).map((sub) => (
														<div
															key={sub.id}
															className="bg-portal-elevated space-y-2 border border-white/10 p-5 transition-colors hover:border-white/25"
														>
															<PortalNavLink
																href={sub.href}
																onNavigateHref={handleGo}
																className="group block"
															>
																<div className="flex items-center justify-between gap-2">
																	<span className="font-display text-portal-fg group-hover:text-portal-accent text-base font-bold">
																		{sub.label}
																	</span>
																	<RiArrowRightUpLine
																		className="text-portal-muted group-hover:text-portal-accent h-4 w-4"
																		aria-hidden="true"
																	/>
																</div>
																{sub.description && (
																	<p className="text-portal-muted mt-1.5 text-xs leading-relaxed">
																		{sub.description}
																	</p>
																)}
															</PortalNavLink>
															{sub.children && sub.children.length > 0 && (
																<div className="space-y-1 border-t border-white/10 pt-2.5">
																	{sub.children.map((nest) => (
																		<PortalNavLink
																			key={nest.id}
																			href={nest.href}
																			onNavigateHref={handleGo}
																			className="text-portal-fg-muted hover:text-portal-accent block text-xs"
																		>
																			→ {nest.label}
																		</PortalNavLink>
																	))}
																</div>
															)}
														</div>
													))}
												</div>
											)}

											{activeDetailMenu.type === 'link' && (
												<div className="bg-portal-elevated border border-white/10 p-6">
													<p className="text-portal-fg-muted text-sm">
														Kanal ini adalah tautan langsung menuju{' '}
														<span className="text-portal-accent font-mono">
															{activeDetailMenu.href}
														</span>
														.
													</p>
												</div>
											)}
										</div>
									)}
								</div>
							</div>
						)}
					</div>
				</div>
			)}
		</>
	);
}
