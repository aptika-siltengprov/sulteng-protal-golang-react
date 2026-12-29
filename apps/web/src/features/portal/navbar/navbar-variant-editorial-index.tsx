import {
	RiArrowRightSLine,
	RiArrowRightUpLine,
	RiCloseLine,
	RiMenuLine,
	RiSearchLine
} from '@remixicon/react';
import { useEffect, useMemo, useState } from 'react';
import { filterMenuTree, type NavMenuItem } from '../model.nav-menu';

interface NavbarVariantEditorialIndexProps {
	menus: ReadonlyArray<NavMenuItem>;
	activeHref: string;
	scrollProgress: number;
	mobileMenuOpen: boolean;
	onToggleMobileMenu: () => void;
	onNavigateHref: (href: string, label?: string) => void;
	onOpenRequestPage: () => void;
}

export function NavbarVariantEditorialIndex({
	menus,
	activeHref,
	scrollProgress,
	mobileMenuOpen,
	onToggleMobileMenu,
	onNavigateHref,
	onOpenRequestPage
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

	const handleGo = (href: string, label?: string) => {
		setOverlayOpen(false);
		setQuery('');
		onNavigateHref(href, label);
	};

	return (
		<>
			<header
				data-testid="navbar-variant-editorial-index"
				className="sticky top-0 z-40 border-b border-white/10 bg-[#0B0B0C]/95 backdrop-blur-xl"
			>
				<div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-6 px-6 lg:px-10">
					<div className="flex shrink-0 items-center gap-6">
						<a
							href="/"
							onClick={(e) => {
								e.preventDefault();
								handleGo('/', 'Beranda');
							}}
							aria-current={activeHref === '/' ? 'page' : undefined}
							className="font-display shrink-0 text-lg font-bold tracking-[-0.03em] whitespace-nowrap text-[#F4F4F0] transition-colors hover:text-white"
						>
							sultengprov.go.id
						</a>

						<button
							type="button"
							aria-expanded={overlayOpen}
							aria-controls="editorial-master-index"
							onClick={() => (overlayOpen ? setOverlayOpen(false) : openIndexFor())}
							className={`hidden h-10 shrink-0 cursor-pointer items-center gap-2.5 border px-3.5 text-xs font-semibold whitespace-nowrap transition-colors md:inline-flex ${
								overlayOpen
									? 'border-[#FF4D24] bg-[#FF4D24] text-[#0B0B0C]'
									: 'border-white/15 bg-[#131316] text-[#F4F4F0] hover:border-[#FF4D24]'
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

					<nav aria-label="Navigasi portal utama" className="hidden items-center gap-7 lg:flex">
						{quickTopMenus.map((menu, idx) => {
							const isCurrent = activeHref === menu.href;
							return (
								<button
									key={menu.id}
									type="button"
									aria-current={isCurrent ? 'page' : undefined}
									onClick={() => {
										if (menu.type === 'link') {
											handleGo(menu.href, menu.label);
										} else {
											openIndexFor(menu.id);
										}
									}}
									className={`group inline-flex shrink-0 cursor-pointer items-baseline gap-2 py-1 text-sm font-medium whitespace-nowrap transition-colors ${
										isCurrent ? 'text-[#F4F4F0]' : 'text-[#8E8E95] hover:text-[#F4F4F0]'
									}`}
								>
									<span className="font-mono text-[10px] text-[#FF4D24] tabular-nums">
										0{idx + 1}
									</span>
									<span>{menu.label}</span>
								</button>
							);
						})}
					</nav>

					<div className="flex shrink-0 items-center gap-3">
						<button
							type="button"
							onClick={onOpenRequestPage}
							aria-current={activeHref === '/ppid' ? 'page' : undefined}
							className={`inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 px-4 text-xs font-semibold tracking-wide whitespace-nowrap transition-colors ${
								activeHref === '/ppid'
									? 'bg-[#F4F4F0] text-[#0B0B0C]'
									: 'bg-[#FF4D24] text-[#0B0B0C] hover:bg-[#FF623D]'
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
							className="inline-flex h-11 w-11 cursor-pointer items-center justify-center border border-white/15 text-[#F4F4F0] md:hidden"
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
					className="h-[2px] w-full origin-left bg-[#FF4D24]"
					style={{ transform: `scaleX(${scrollProgress})` }}
				/>
			</header>

			{overlayOpen && (
				<div
					id="editorial-master-index"
					role="dialog"
					aria-modal="true"
					aria-label="Indeks master navigasi portal"
					className="nav-overlay-enter fixed inset-x-0 top-16 bottom-0 z-50 hidden flex-col bg-[#0B0B0C]/98 backdrop-blur-2xl md:flex"
				>
					<div className="border-b border-white/10">
						<div className="mx-auto flex max-w-[1440px] items-center justify-between gap-6 px-6 py-4 lg:px-10">
							<div className="relative max-w-xl flex-1">
								<RiSearchLine
									className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#FF4D24]"
									aria-hidden="true"
								/>
								<input
									autoFocus
									type="search"
									value={query}
									onChange={(e) => setQuery(e.target.value)}
									placeholder={`Telusuri ${visibleMenus.length} menu utama, kolom mega-menu & sub-menu...`}
									className="h-11 w-full border border-white/15 bg-[#131316] pr-4 pl-10 text-sm text-[#F4F4F0] placeholder:text-[#71717A] focus:border-[#FF4D24] focus:outline-none"
								/>
							</div>

							<div className="flex items-center gap-4">
								<span className="font-mono text-xs text-[#8E8E95] tabular-nums">
									Total {visibleMenus.length} kanal aktif · Tekan Esc untuk menutup
								</span>
								<button
									type="button"
									onClick={() => setOverlayOpen(false)}
									aria-label="Tutup indeks penuh"
									className="inline-flex h-10 cursor-pointer items-center gap-1.5 border border-white/15 px-3.5 text-xs font-semibold text-[#F4F4F0] hover:border-[#FF4D24]"
								>
									<RiCloseLine className="h-4 w-4" aria-hidden="true" />
									<span>Tutup</span>
								</button>
							</div>
						</div>
					</div>

					<div className="mx-auto flex w-full max-w-[1440px] flex-1 overflow-hidden px-6 lg:px-10">
						{query.trim() ? (
							<div className="w-full overflow-y-auto py-8">
								<p className="mb-5 font-mono text-xs text-[#8E8E95]">
									Hasil pencarian untuk &ldquo;{query}&rdquo; ({searchHits.length})
								</p>
								{searchHits.length === 0 ? (
									<p className="py-12 text-center text-base text-[#8E8E95]">
										Tidak ada tautan yang cocok. Coba kata kunci lain seperti Layanan, APBD, atau
										Profil.
									</p>
								) : (
									<div className="grid grid-cols-3 gap-4">
										{searchHits.map((hit) => (
											<button
												key={hit.id}
												type="button"
												onClick={() => handleGo(hit.href, hit.label)}
												className="group cursor-pointer border border-white/10 bg-[#131316] p-4 text-left transition-colors hover:border-[#FF4D24]"
											>
												<p className="font-mono text-[11px] text-[#8E8E95]">{hit.path}</p>
												<div className="mt-1 flex items-center justify-between gap-2">
													<span className="font-display text-base font-semibold text-[#F4F4F0] group-hover:text-[#FF4D24]">
														{hit.label}
													</span>
													<RiArrowRightUpLine
														className="h-4 w-4 shrink-0 text-[#FF4D24]"
														aria-hidden="true"
													/>
												</div>
												{hit.description && (
													<p className="mt-1.5 text-xs text-[#8E8E95]">{hit.description}</p>
												)}
											</button>
										))}
									</div>
								)}
							</div>
						) : (
							<div className="grid w-full grid-cols-12">
								<div className="col-span-4 overflow-y-auto border-r border-white/10 py-6 pr-6">
									<p className="mb-3 font-mono text-[11px] text-[#8E8E95]">Daftar Kanal Utama</p>
									<div className="divide-y divide-white/10">
										{visibleMenus.map((menu, idx) => {
											const isSelected = activeDetailMenu?.id === menu.id;
											const childCount =
												menu.type === 'mega'
													? (menu.columns ?? []).reduce((sum, c) => sum + c.items.length, 0)
													: (menu.items?.length ?? 0);

											return (
												<button
													key={menu.id}
													type="button"
													onMouseEnter={() => setSelectedMenuId(menu.id)}
													onClick={() => {
														setSelectedMenuId(menu.id);
														if (menu.type === 'link') {
															handleGo(menu.href, menu.label);
														}
													}}
													className={`group flex w-full cursor-pointer items-center justify-between py-3.5 text-left transition-colors ${
														isSelected ? 'text-[#F4F4F0]' : 'text-[#8E8E95] hover:text-[#F4F4F0]'
													}`}
												>
													<div className="flex min-w-0 items-baseline gap-3.5">
														<span
															className={`font-mono text-xs tabular-nums ${
																isSelected ? 'text-[#FF4D24]' : 'text-[#52525B]'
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
															<span className="font-mono text-[11px] text-[#71717A] tabular-nums">
																{childCount}
															</span>
														)}
														<RiArrowRightSLine
															className={`h-4 w-4 transition-transform duration-150 ${
																isSelected
																	? 'translate-x-1 text-[#FF4D24]'
																	: 'text-[#52525B] group-hover:translate-x-0.5'
															}`}
															aria-hidden="true"
														/>
													</div>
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
													<p className="font-mono text-xs text-[#FF4D24]">
														{activeDetailMenu.type === 'mega'
															? 'Mega Menu Terstruktur'
															: activeDetailMenu.type === 'dropdown'
																? 'Kelompok Sub-Menu'
																: 'Tautan Langsung'}
													</p>
													<h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-[#F4F4F0]">
														{activeDetailMenu.label}
													</h2>
													{activeDetailMenu.description && (
														<p className="text-sm leading-relaxed text-[#A1A1AA]">
															{activeDetailMenu.description}
														</p>
													)}
												</div>
												<a
													href={activeDetailMenu.href}
													onClick={(e) => {
														e.preventDefault();
														handleGo(activeDetailMenu.href, activeDetailMenu.label);
													}}
													className="inline-flex h-10 shrink-0 items-center gap-2 bg-[#F4F4F0] px-4 text-xs font-semibold text-[#0B0B0C] transition-colors hover:bg-[#FF4D24]"
												>
													<span>Buka Halaman Utama</span>
													<RiArrowRightUpLine className="h-4 w-4" aria-hidden="true" />
												</a>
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
																<p className="border-b border-white/10 pb-2 font-mono text-xs text-[#FF4D24]">
																	{col.title}
																</p>
																<ul className="space-y-4">
																	{col.items.map((item) => (
																		<li key={item.id} className="space-y-1.5">
																			<a
																				href={item.href}
																				onClick={(e) => {
																					e.preventDefault();
																					handleGo(item.href, item.label);
																				}}
																				className="group block"
																			>
																				<span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F4F4F0] group-hover:text-[#FF4D24]">
																					<span>{item.label}</span>
																					<RiArrowRightUpLine
																						className="h-3.5 w-3.5 opacity-60 group-hover:opacity-100"
																						aria-hidden="true"
																					/>
																				</span>
																				{item.description && (
																					<p className="mt-0.5 text-xs leading-relaxed text-[#8E8E95]">
																						{item.description}
																					</p>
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
																									handleGo(nest.href, nest.label);
																								}}
																								className="text-xs text-[#A1A1AA] hover:text-[#FF4D24]"
																							>
																								→ {nest.label}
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

													{activeDetailMenu.spotlight && (
														<div className="flex items-center justify-between gap-6 border border-white/10 bg-[#131316] p-6">
															<div className="max-w-xl space-y-1.5">
																<p className="font-mono text-[11px] text-[#FF4D24]">
																	{activeDetailMenu.spotlight.kicker}
																</p>
																<h3 className="font-display text-lg font-bold text-[#F4F4F0]">
																	{activeDetailMenu.spotlight.title}
																</h3>
																<p className="text-xs leading-relaxed text-[#A1A1AA]">
																	{activeDetailMenu.spotlight.description}
																</p>
															</div>
															<a
																href={activeDetailMenu.spotlight.href}
																onClick={(e) => {
																	e.preventDefault();
																	handleGo(
																		activeDetailMenu.spotlight!.href,
																		activeDetailMenu.spotlight!.ctaLabel
																	);
																}}
																className="inline-flex h-10 shrink-0 items-center gap-1.5 bg-[#FF4D24] px-4 text-xs font-semibold text-[#0B0B0C] hover:bg-[#FF623D]"
															>
																<span>{activeDetailMenu.spotlight.ctaLabel}</span>
																<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
															</a>
														</div>
													)}
												</div>
											)}

											{activeDetailMenu.type === 'dropdown' && (
												<div className="grid grid-cols-2 gap-5">
													{(activeDetailMenu.items ?? []).map((sub) => (
														<div
															key={sub.id}
															className="space-y-2 border border-white/10 bg-[#131316] p-5 transition-colors hover:border-white/25"
														>
															<a
																href={sub.href}
																onClick={(e) => {
																	e.preventDefault();
																	handleGo(sub.href, sub.label);
																}}
																className="group block"
															>
																<div className="flex items-center justify-between gap-2">
																	<span className="font-display text-base font-bold text-[#F4F4F0] group-hover:text-[#FF4D24]">
																		{sub.label}
																	</span>
																	<RiArrowRightUpLine
																		className="h-4 w-4 text-[#8E8E95] group-hover:text-[#FF4D24]"
																		aria-hidden="true"
																	/>
																</div>
																{sub.description && (
																	<p className="mt-1.5 text-xs leading-relaxed text-[#8E8E95]">
																		{sub.description}
																	</p>
																)}
															</a>
															{sub.children && sub.children.length > 0 && (
																<div className="space-y-1 border-t border-white/10 pt-2.5">
																	{sub.children.map((nest) => (
																		<a
																			key={nest.id}
																			href={nest.href}
																			onClick={(e) => {
																				e.preventDefault();
																				handleGo(nest.href, nest.label);
																			}}
																			className="block text-xs text-[#A1A1AA] hover:text-[#FF4D24]"
																		>
																			→ {nest.label}
																		</a>
																	))}
																</div>
															)}
														</div>
													))}
												</div>
											)}

											{activeDetailMenu.type === 'link' && (
												<div className="border border-white/10 bg-[#131316] p-6">
													<p className="text-sm text-[#A1A1AA]">
														Kanal ini adalah tautan langsung menuju{' '}
														<span className="font-mono text-[#FF4D24]">
															{activeDetailMenu.href}
														</span>
														. Anda dapat mengubahnya menjadi Sub-Menu atau Mega Menu kapan saja di
														Kelola Menu.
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
