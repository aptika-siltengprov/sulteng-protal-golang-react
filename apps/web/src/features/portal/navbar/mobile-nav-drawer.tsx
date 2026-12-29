import {
	RiArrowDownSLine,
	RiArrowRightUpLine,
	RiCloseLine,
	RiEqualizerLine,
	RiSearchLine
} from '@remixicon/react';
import { useState } from 'react';
import { filterMenuTree, type NavMenuItem } from '../model.nav-menu';

interface MobileNavDrawerProps {
	isOpen: boolean;
	menus: ReadonlyArray<NavMenuItem>;
	activeHref: string;
	onClose: () => void;
	onNavigateHref: (href: string, label?: string) => void;
	onOpenManager: () => void;
}

export function MobileNavDrawer({
	isOpen,
	menus,
	activeHref,
	onClose,
	onNavigateHref,
	onOpenManager
}: MobileNavDrawerProps) {
	const [expandedMenuIds, setExpandedMenuIds] = useState<Record<string, boolean>>({});
	const [query, setQuery] = useState('');

	if (!isOpen) return null;

	const visibleMenus = menus.filter((m) => m.visible);
	const searchHits = query.trim() ? filterMenuTree(visibleMenus, query) : [];

	const toggleMenu = (id: string) => {
		setExpandedMenuIds((prev) => ({ ...prev, [id]: !prev[id] }));
	};

	const handleGo = (href: string, label?: string) => {
		setQuery('');
		onClose();
		onNavigateHref(href, label);
	};

	return (
		<div
			id="portal-mobile-nav"
			role="dialog"
			aria-modal="true"
			aria-label="Navigasi seluler portal"
			className="nav-overlay-enter fixed inset-0 z-50 flex flex-col bg-[#0B0B0C]/98 backdrop-blur-xl md:hidden"
		>
			<div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-5">
				<span className="font-display text-base font-bold tracking-[-0.03em] text-[#F4F4F0]">
					Menu Navigasi
				</span>
				<div className="flex items-center gap-2">
					<button
						type="button"
						onClick={() => {
							onClose();
							onOpenManager();
						}}
						className="inline-flex h-11 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-medium text-[#F4F4F0] hover:border-[#FF4D24]"
					>
						<RiEqualizerLine className="h-3.5 w-3.5 text-[#FF4D24]" aria-hidden="true" />
						<span>Kelola</span>
					</button>
					<button
						type="button"
						onClick={onClose}
						aria-label="Tutup menu seluler"
						className="inline-flex h-11 w-11 cursor-pointer items-center justify-center border border-white/15 text-[#F4F4F0] hover:border-white/40"
					>
						<RiCloseLine className="h-5 w-5" aria-hidden="true" />
					</button>
				</div>
			</div>

			<div className="border-b border-white/10 px-5 py-3">
				<label htmlFor="mobile-nav-search" className="sr-only">
					Cari menu atau layanan
				</label>
				<div className="relative">
					<RiSearchLine
						className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#8E8E95]"
						aria-hidden="true"
					/>
					<input
						id="mobile-nav-search"
						type="search"
						value={query}
						onChange={(e) => setQuery(e.target.value)}
						placeholder={`Cari di ${visibleMenus.length} menu & sub-menu...`}
						className="h-11 w-full border border-white/15 bg-[#131316] pr-3 pl-9 text-sm text-[#F4F4F0] placeholder:text-[#8E8E95] focus:border-[#FF4D24] focus:outline-none"
					/>
				</div>
			</div>

			<nav aria-label="Daftar menu seluler" className="flex-1 overflow-y-auto px-5 py-3">
				{query.trim() ? (
					<div className="space-y-1">
						{searchHits.length === 0 ? (
							<p className="py-8 text-center text-sm text-[#8E8E95]">
								Tidak ada menu yang cocok dengan &ldquo;{query}&rdquo;.
							</p>
						) : (
							searchHits.map((hit) => (
								<button
									key={hit.id}
									type="button"
									onClick={() => handleGo(hit.href, hit.label)}
									className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 border-b border-white/10 py-3 text-left"
								>
									<div>
										<p className="font-mono text-[11px] text-[#8E8E95]">{hit.path}</p>
										<p className="text-sm font-medium text-[#F4F4F0]">{hit.label}</p>
									</div>
									<RiArrowRightUpLine
										className="h-4 w-4 shrink-0 text-[#FF4D24]"
										aria-hidden="true"
									/>
								</button>
							))
						)}
					</div>
				) : (
					<div className="divide-y divide-white/10">
						{visibleMenus.map((menu) => {
							const hasChildren =
								(menu.type === 'dropdown' && (menu.items?.length ?? 0) > 0) ||
								(menu.type === 'mega' && (menu.columns?.length ?? 0) > 0);
							const isExpanded = Boolean(expandedMenuIds[menu.id]);
							const isCurrent = activeHref === menu.href;

							return (
								<div key={menu.id} className="py-1">
									<div className="flex min-h-12 items-center justify-between gap-2">
										<a
											href={menu.href}
											onClick={(e) => {
												e.preventDefault();
												handleGo(menu.href, menu.label);
											}}
											aria-current={isCurrent ? 'page' : undefined}
											className={`font-display flex-1 py-2.5 text-base font-semibold transition-colors ${
												isCurrent ? 'text-[#FF4D24]' : 'text-[#F4F4F0]'
											}`}
										>
											{menu.label}
										</a>
										{hasChildren ? (
											<button
												type="button"
												aria-expanded={isExpanded}
												aria-label={`Buka sub-menu ${menu.label}`}
												onClick={() => toggleMenu(menu.id)}
												className="inline-flex h-11 w-11 cursor-pointer items-center justify-center text-[#A1A1AA] hover:text-[#F4F4F0]"
											>
												<RiArrowDownSLine
													className={`h-4 w-4 transition-transform duration-200 ${
														isExpanded ? 'rotate-180 text-[#FF4D24]' : ''
													}`}
													aria-hidden="true"
												/>
											</button>
										) : (
											<RiArrowRightUpLine className="h-4 w-4 text-[#8E8E95]" aria-hidden="true" />
										)}
									</div>

									{hasChildren && isExpanded && (
										<div className="nav-panel-enter mb-3 space-y-4 border-t border-white/10 pt-3 pl-3">
											{menu.type === 'dropdown' &&
												(menu.items ?? []).map((sub) => (
													<div key={sub.id} className="space-y-1.5">
														<a
															href={sub.href}
															onClick={(e) => {
																e.preventDefault();
																handleGo(sub.href, sub.label);
															}}
															className="block py-1 text-sm font-medium text-[#F4F4F0] hover:text-[#FF4D24]"
														>
															{sub.label}
															{sub.description && (
																<span className="mt-0.5 block text-xs font-normal text-[#8E8E95]">
																	{sub.description}
																</span>
															)}
														</a>
														{sub.children && sub.children.length > 0 && (
															<div className="space-y-1 pl-3">
																{sub.children.map((nest) => (
																	<a
																		key={nest.id}
																		href={nest.href}
																		onClick={(e) => {
																			e.preventDefault();
																			handleGo(nest.href, nest.label);
																		}}
																		className="flex min-h-9 items-center gap-2 text-xs text-[#A1A1AA] hover:text-[#FF4D24]"
																	>
																		<span aria-hidden="true">—</span>
																		<span>{nest.label}</span>
																	</a>
																))}
															</div>
														)}
													</div>
												))}

											{menu.type === 'mega' &&
												(menu.columns ?? []).map((col) => (
													<div key={col.id} className="space-y-2">
														<p className="font-mono text-[11px] font-medium text-[#FF4D24]">
															{col.title}
														</p>
														<div className="space-y-2">
															{col.items.map((sub) => (
																<div key={sub.id} className="space-y-1">
																	<a
																		href={sub.href}
																		onClick={(e) => {
																			e.preventDefault();
																			handleGo(sub.href, sub.label);
																		}}
																		className="block py-1 text-sm font-medium text-[#F4F4F0] hover:text-[#FF4D24]"
																	>
																		{sub.label}
																	</a>
																	{sub.children && sub.children.length > 0 && (
																		<div className="space-y-1 pl-3">
																			{sub.children.map((nest) => (
																				<a
																					key={nest.id}
																					href={nest.href}
																					onClick={(e) => {
																						e.preventDefault();
																						handleGo(nest.href, nest.label);
																					}}
																					className="flex min-h-9 items-center gap-2 text-xs text-[#A1A1AA] hover:text-[#FF4D24]"
																				>
																					<span aria-hidden="true">—</span>
																					<span>{nest.label}</span>
																				</a>
																			))}
																		</div>
																	)}
																</div>
															))}
														</div>
													</div>
												))}
										</div>
									)}
								</div>
							);
						})}
					</div>
				)}
			</nav>
		</div>
	);
}
