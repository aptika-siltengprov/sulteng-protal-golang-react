import {
	RiAddLine,
	RiArrowDownLine,
	RiArrowUpLine,
	RiCheckLine,
	RiCloseLine,
	RiCodeLine,
	RiDeleteBinLine,
	RiEyeLine,
	RiEyeOffLine,
	RiFileCopyLine,
	RiFolderAddLine,
	RiRestartLine,
	RiStackLine
} from '@remixicon/react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
	addMegaColumn,
	addMegaColumnItem,
	addNestedChildItem,
	addSubMenuItem,
	addTopMenuItem,
	buildStressTestMenus,
	countMenuStats,
	DEFAULT_PORTAL_MENUS,
	deleteMegaColumn,
	deleteMegaColumnItem,
	deleteNestedChildItem,
	deleteSubMenuItem,
	deleteTopMenuItem,
	parseMenuConfig,
	PORTAL_ROUTE_OPTIONS,
	reorderTopMenuItem,
	serializeMenuConfig,
	updateTopMenuItem,
	type NavMenuItem,
	type NavMenuType
} from '../model.nav-menu';

interface MenuManagerDrawerProps {
	isOpen: boolean;
	menus: ReadonlyArray<NavMenuItem>;
	onChangeMenus: (nextMenus: NavMenuItem[]) => void;
	onClose: () => void;
}

type ManagerTab = 'builder' | 'json';

export function MenuManagerDrawer({
	isOpen,
	menus,
	onChangeMenus,
	onClose
}: MenuManagerDrawerProps) {
	const [activeTab, setActiveTab] = useState<ManagerTab>('builder');
	const [selectedMenuId, setSelectedMenuId] = useState<string>(menus[0]?.id ?? '');

	const [newLabel, setNewLabel] = useState('');
	const [newHref, setNewHref] = useState('/layanan');
	const [newType, setNewType] = useState<NavMenuType>('mega');
	const [newDescription, setNewDescription] = useState('');
	const [formError, setFormError] = useState<string | null>(null);

	const [subLabel, setSubLabel] = useState('');
	const [subHref, setSubHref] = useState('/layanan');
	const [subDesc, setSubDesc] = useState('');

	const [colTitle, setColTitle] = useState('');
	const [colItemDrafts, setColItemDrafts] = useState<
		Record<string, { label: string; href: string; description: string }>
	>({});

	const [nestedDrafts, setNestedDrafts] = useState<Record<string, { label: string; href: string }>>(
		{}
	);

	const [jsonText, setJsonText] = useState('');
	const [jsonError, setJsonError] = useState<string | null>(null);
	const [jsonSuccess, setJsonSuccess] = useState<string | null>(null);
	const [copiedJson, setCopiedJson] = useState(false);

	const stats = useMemo(() => countMenuStats(menus), [menus]);
	const selectedMenu = useMemo(
		() => menus.find((m) => m.id === selectedMenuId) ?? menus[0] ?? null,
		[menus, selectedMenuId]
	);

	useEffect(() => {
		if (!isOpen) return;
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				onClose();
			}
		};
		window.addEventListener('keydown', onKeyDown);
		return () => window.removeEventListener('keydown', onKeyDown);
	}, [isOpen, onClose]);

	if (!isOpen) return null;

	const handleAddTopMenu = (event: FormEvent) => {
		event.preventDefault();
		setFormError(null);
		try {
			const next = addTopMenuItem(menus, {
				label: newLabel,
				href: newHref,
				type: newType,
				description: newDescription
			});
			onChangeMenus(next);
			setSelectedMenuId(next[next.length - 1]?.id ?? '');
			setNewLabel('');
			setNewDescription('');
		} catch (err) {
			setFormError(err instanceof Error ? err.message : 'Gagal menambahkan menu.');
		}
	};

	const handleOpenJsonTab = () => {
		setJsonText(serializeMenuConfig(menus));
		setJsonError(null);
		setJsonSuccess(null);
		setActiveTab('json');
	};

	const handleApplyJson = () => {
		setJsonError(null);
		setJsonSuccess(null);
		try {
			const parsed = parseMenuConfig(jsonText);
			onChangeMenus(parsed);
			setSelectedMenuId(parsed[0]?.id ?? '');
			setJsonSuccess(`Berhasil memuat ${parsed.length} menu dari JSON.`);
		} catch (err) {
			setJsonError(err instanceof Error ? err.message : 'JSON tidak valid.');
		}
	};

	const handleCopyJson = async () => {
		try {
			await navigator.clipboard.writeText(serializeMenuConfig(menus));
			setCopiedJson(true);
			window.setTimeout(() => setCopiedJson(false), 1800);
		} catch {
			// Ignore clipboard failures in restricted contexts
		}
	};

	return (
		<div className="fixed inset-0 z-50 flex justify-end">
			<button
				type="button"
				aria-label="Tutup panel kelola menu"
				onClick={onClose}
				className="nav-backdrop-enter fixed inset-0 cursor-pointer bg-black/70 backdrop-blur-sm"
			/>

			<aside
				role="dialog"
				aria-modal="true"
				aria-label="Kelola Menu Navigasi (CMS)"
				className="nav-drawer-right bg-portal-surface text-portal-fg relative z-10 flex h-full w-full max-w-4xl flex-col border-l border-white/15 shadow-2xl"
			>
				<div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-6 py-4">
					<div>
						<h2 className="font-display text-portal-fg text-lg font-bold tracking-[-0.02em]">
							Kelola Menu Navigasi
						</h2>
						<p className="text-portal-muted mt-0.5 font-mono text-[11px] tabular-nums">
							{stats.totalTopMenus} Menu Utama · {stats.megaMenus} Mega Menu · {stats.totalSubItems}{' '}
							Sub-Item · Tersimpan otomatis
						</p>
					</div>

					<div className="flex items-center gap-2">
						<div
							role="tablist"
							aria-label="Mode editor menu"
							className="bg-portal-elevated inline-flex border border-white/15 p-0.5"
						>
							<button
								type="button"
								role="tab"
								aria-selected={activeTab === 'builder'}
								onClick={() => setActiveTab('builder')}
								className={`inline-flex h-8 cursor-pointer items-center gap-1.5 px-3 text-xs font-medium transition-colors ${
									activeTab === 'builder'
										? 'bg-portal-fg text-portal-bg'
										: 'text-portal-fg-muted hover:text-portal-fg'
								}`}
							>
								<RiStackLine className="h-3.5 w-3.5" aria-hidden="true" />
								<span>Editor Visual</span>
							</button>
							<button
								type="button"
								role="tab"
								aria-selected={activeTab === 'json'}
								onClick={handleOpenJsonTab}
								className={`inline-flex h-8 cursor-pointer items-center gap-1.5 px-3 text-xs font-medium transition-colors ${
									activeTab === 'json'
										? 'bg-portal-fg text-portal-bg'
										: 'text-portal-fg-muted hover:text-portal-fg'
								}`}
							>
								<RiCodeLine className="h-3.5 w-3.5" aria-hidden="true" />
								<span>JSON Schema</span>
							</button>
						</div>

						<button
							type="button"
							onClick={onClose}
							aria-label="Tutup editor menu"
							className="text-portal-fg-muted hover:text-portal-fg inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-white/15 hover:border-white/40"
						>
							<RiCloseLine className="h-4 w-4" aria-hidden="true" />
						</button>
					</div>
				</div>

				<div className="bg-portal-surface-hover flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-6 py-2.5 text-xs">
					<span className="text-portal-muted">
						Perubahan langsung tampil di semua varian navbar.
					</span>
					<div className="flex flex-wrap items-center gap-2">
						<button
							type="button"
							onClick={() => {
								const dense = buildStressTestMenus();
								onChangeMenus(dense);
								setSelectedMenuId(dense[0]?.id ?? '');
							}}
							className="border-portal-accent/45 bg-portal-accent/10 text-portal-fg hover:border-portal-accent hover:bg-portal-accent/20 inline-flex h-8 cursor-pointer items-center gap-1.5 border px-3 text-xs font-semibold transition-colors"
						>
							<RiAddLine className="text-portal-accent h-3.5 w-3.5" aria-hidden="true" />
							<span>Muat Uji Padat (12 Menu)</span>
						</button>
						<button
							type="button"
							onClick={() => {
								onChangeMenus(DEFAULT_PORTAL_MENUS);
								setSelectedMenuId(DEFAULT_PORTAL_MENUS[0]?.id ?? '');
							}}
							className="text-portal-fg-muted hover:text-portal-fg inline-flex h-8 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-medium transition-colors hover:border-white/35"
						>
							<RiRestartLine className="h-3.5 w-3.5" aria-hidden="true" />
							<span>Reset Default (7 Menu)</span>
						</button>
					</div>
				</div>

				{activeTab === 'json' ? (
					<div className="flex flex-1 flex-col gap-4 overflow-y-auto p-6">
						<div className="flex items-center justify-between gap-4">
							<p className="text-portal-fg-muted text-xs leading-relaxed">
								Salin struktur JSON ini untuk backend CMS Anda, atau tempel JSON baru untuk langsung
								menguji struktur menu kustom.
							</p>
							<button
								type="button"
								onClick={handleCopyJson}
								className="text-portal-fg hover:border-portal-accent inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-medium"
							>
								{copiedJson ? (
									<>
										<RiCheckLine className="text-portal-success h-3.5 w-3.5" aria-hidden="true" />
										<span>Tersalin</span>
									</>
								) : (
									<>
										<RiFileCopyLine className="h-3.5 w-3.5" aria-hidden="true" />
										<span>Salin JSON</span>
									</>
								)}
							</button>
						</div>

						<label htmlFor="nav-json-editor" className="sr-only">
							JSON Konfigurasi Menu
						</label>
						<textarea
							id="nav-json-editor"
							value={jsonText}
							onChange={(e) => setJsonText(e.target.value)}
							spellCheck={false}
							className="bg-portal-bg text-portal-fg-secondary focus:border-portal-accent min-h-[380px] flex-1 border border-white/15 p-4 font-mono text-xs leading-relaxed focus:outline-none"
						/>

						{jsonError && (
							<p role="alert" className="text-portal-danger text-xs font-medium">
								{jsonError}
							</p>
						)}
						{jsonSuccess && (
							<p className="text-portal-success text-xs font-medium">{jsonSuccess}</p>
						)}

						<div className="flex justify-end gap-2">
							<button
								type="button"
								onClick={() => setJsonText(serializeMenuConfig(menus))}
								className="text-portal-fg-muted hover:text-portal-fg inline-flex h-10 cursor-pointer items-center border border-white/15 px-4 text-xs font-medium"
							>
								Muat Ulang dari State
							</button>
							<button
								type="button"
								onClick={handleApplyJson}
								className="bg-portal-accent text-portal-bg hover:bg-portal-accent-hover inline-flex h-10 cursor-pointer items-center px-5 text-xs font-semibold"
							>
								Terapkan JSON ke Navbar
							</button>
						</div>
					</div>
				) : (
					<div className="grid flex-1 grid-cols-1 overflow-hidden md:grid-cols-12">
						<div className="bg-portal-bg flex flex-col overflow-y-auto border-b border-white/10 md:col-span-5 md:border-r md:border-b-0">
							<form onSubmit={handleAddTopMenu} className="space-y-3 border-b border-white/10 p-5">
								<p className="text-portal-accent font-mono text-[11px] font-medium">
									Tambah Menu Utama Baru
								</p>

								<div>
									<label
										htmlFor="cms-new-label"
										className="text-portal-fg-muted mb-1 block text-xs"
									>
										Nama Menu
									</label>
									<input
										id="cms-new-label"
										type="text"
										value={newLabel}
										onChange={(e) => setNewLabel(e.target.value)}
										placeholder="Contoh: Investasi & Ekonomi"
										className="bg-portal-elevated text-portal-fg placeholder:text-portal-subtle focus:border-portal-accent h-9 w-full border border-white/15 px-3 text-xs focus:outline-none"
									/>
								</div>

								<div className="grid grid-cols-2 gap-2.5">
									<div>
										<label
											htmlFor="cms-new-type"
											className="text-portal-fg-muted mb-1 block text-xs"
										>
											Tipe Menu
										</label>
										<select
											id="cms-new-type"
											value={newType}
											onChange={(e) => setNewType(e.target.value as NavMenuType)}
											className="bg-portal-elevated text-portal-fg focus:border-portal-accent h-9 w-full border border-white/15 px-2.5 text-xs focus:outline-none"
										>
											<option value="mega">Mega Menu</option>
											<option value="dropdown">Sub-Menu</option>
											<option value="link">Link Langsung</option>
										</select>
									</div>
									<div>
										<label
											htmlFor="cms-new-href"
											className="text-portal-fg-muted mb-1 block text-xs"
										>
											Tujuan Rute
										</label>
										<input
											id="cms-new-href"
											type="text"
											list="portal-route-datalist"
											value={newHref}
											onChange={(e) => setNewHref(e.target.value)}
											placeholder="/layanan"
											className="bg-portal-elevated text-portal-fg focus:border-portal-accent h-9 w-full border border-white/15 px-2.5 font-mono text-xs focus:outline-none"
										/>
									</div>
								</div>

								<div>
									<label htmlFor="cms-new-desc" className="text-portal-fg-muted mb-1 block text-xs">
										Ringkasan Singkat (Opsional)
									</label>
									<input
										id="cms-new-desc"
										type="text"
										value={newDescription}
										onChange={(e) => setNewDescription(e.target.value)}
										placeholder="Deskripsi singkat kanal menu..."
										className="bg-portal-elevated text-portal-fg placeholder:text-portal-subtle focus:border-portal-accent h-9 w-full border border-white/15 px-3 text-xs focus:outline-none"
									/>
								</div>

								{formError && (
									<p role="alert" className="text-portal-danger text-xs font-medium">
										{formError}
									</p>
								)}

								<button
									type="submit"
									className="bg-portal-accent text-portal-bg hover:bg-portal-accent-hover inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 px-4 text-xs font-semibold transition-colors"
								>
									<RiAddLine className="h-3.5 w-3.5" aria-hidden="true" />
									<span>Tambahkan ke Navbar</span>
								</button>
							</form>

							<div className="flex-1 space-y-1.5 p-4">
								<p className="text-portal-muted px-1 pb-1 font-mono text-[11px] tabular-nums">
									Urutan Menu ({menus.length})
								</p>

								{menus.map((menu, idx) => {
									const isSelected = selectedMenu?.id === menu.id;
									const typeLabel =
										menu.type === 'mega' ? 'Mega' : menu.type === 'dropdown' ? 'Sub' : 'Link';

									return (
										<div
											key={menu.id}
											className={`flex items-center justify-between gap-2 border px-3 py-2 transition-colors ${
												isSelected
													? 'border-portal-accent bg-portal-elevated'
													: 'bg-portal-surface-hover border-white/10 hover:border-white/25'
											} ${!menu.visible ? 'opacity-55' : ''}`}
										>
											<button
												type="button"
												onClick={() => setSelectedMenuId(menu.id)}
												className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left"
											>
												<span className="text-portal-accent font-mono text-[11px] tabular-nums">
													{String(idx + 1).padStart(2, '0')}
												</span>
												<div className="min-w-0">
													<p className="text-portal-fg truncate text-xs font-semibold">
														{menu.label}
													</p>
													<p className="text-portal-muted font-mono text-[10px]">
														{typeLabel} · {menu.href}
													</p>
												</div>
											</button>

											<div className="flex shrink-0 items-center gap-0.5">
												<button
													type="button"
													aria-label={`Naikkan posisi ${menu.label}`}
													disabled={idx === 0}
													onClick={() => onChangeMenus(reorderTopMenuItem(menus, menu.id, 'up'))}
													className="text-portal-fg-muted hover:text-portal-fg inline-flex h-7 w-7 cursor-pointer items-center justify-center disabled:opacity-30"
												>
													<RiArrowUpLine className="h-3.5 w-3.5" aria-hidden="true" />
												</button>
												<button
													type="button"
													aria-label={`Turunkan posisi ${menu.label}`}
													disabled={idx === menus.length - 1}
													onClick={() => onChangeMenus(reorderTopMenuItem(menus, menu.id, 'down'))}
													className="text-portal-fg-muted hover:text-portal-fg inline-flex h-7 w-7 cursor-pointer items-center justify-center disabled:opacity-30"
												>
													<RiArrowDownLine className="h-3.5 w-3.5" aria-hidden="true" />
												</button>
												<button
													type="button"
													aria-label={
														menu.visible
															? `Sembunyikan menu ${menu.label}`
															: `Tampilkan menu ${menu.label}`
													}
													onClick={() =>
														onChangeMenus(
															updateTopMenuItem(menus, menu.id, { visible: !menu.visible })
														)
													}
													className="text-portal-fg-muted hover:text-portal-fg inline-flex h-7 w-7 cursor-pointer items-center justify-center"
												>
													{menu.visible ? (
														<RiEyeLine className="h-3.5 w-3.5" aria-hidden="true" />
													) : (
														<RiEyeOffLine
															className="text-portal-danger h-3.5 w-3.5"
															aria-hidden="true"
														/>
													)}
												</button>
												<button
													type="button"
													aria-label={`Hapus menu ${menu.label}`}
													onClick={() => {
														const remaining = deleteTopMenuItem(menus, menu.id);
														onChangeMenus(remaining);
														if (selectedMenu?.id === menu.id) {
															setSelectedMenuId(remaining[0]?.id ?? '');
														}
													}}
													className="text-portal-fg-muted hover:text-portal-danger inline-flex h-7 w-7 cursor-pointer items-center justify-center"
												>
													<RiDeleteBinLine className="h-3.5 w-3.5" aria-hidden="true" />
												</button>
											</div>
										</div>
									);
								})}
							</div>
						</div>

						<div className="overflow-y-auto p-6 md:col-span-7">
							{!selectedMenu ? (
								<p className="text-portal-muted py-12 text-center text-sm">
									Pilih atau tambahkan menu di sisi kiri untuk mengatur sub-menu dan mega-menu.
								</p>
							) : (
								<div className="space-y-6">
									<div className="space-y-3 border-b border-white/10 pb-5">
										<p className="text-portal-accent font-mono text-[11px]">
											Pengaturan Menu Terpilih
										</p>

										<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
											<div>
												<label
													htmlFor="edit-menu-label"
													className="text-portal-fg-muted mb-1 block text-xs"
												>
													Label Menu
												</label>
												<input
													id="edit-menu-label"
													type="text"
													value={selectedMenu.label}
													onChange={(e) =>
														onChangeMenus(
															updateTopMenuItem(menus, selectedMenu.id, {
																label: e.target.value
															})
														)
													}
													className="bg-portal-elevated text-portal-fg focus:border-portal-accent h-9 w-full border border-white/15 px-3 text-xs focus:outline-none"
												/>
											</div>
											<div>
												<label
													htmlFor="edit-menu-href"
													className="text-portal-fg-muted mb-1 block text-xs"
												>
													URL / Rute
												</label>
												<input
													id="edit-menu-href"
													type="text"
													list="portal-route-datalist"
													value={selectedMenu.href}
													onChange={(e) =>
														onChangeMenus(
															updateTopMenuItem(menus, selectedMenu.id, {
																href: e.target.value
															})
														)
													}
													className="bg-portal-elevated text-portal-fg focus:border-portal-accent h-9 w-full border border-white/15 px-3 font-mono text-xs focus:outline-none"
												/>
											</div>
										</div>

										<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
											<div>
												<label
													htmlFor="edit-menu-type"
													className="text-portal-fg-muted mb-1 block text-xs"
												>
													Struktur Panel
												</label>
												<select
													id="edit-menu-type"
													value={selectedMenu.type}
													onChange={(e) =>
														onChangeMenus(
															updateTopMenuItem(menus, selectedMenu.id, {
																type: e.target.value as NavMenuType
															})
														)
													}
													className="bg-portal-elevated text-portal-fg focus:border-portal-accent h-9 w-full border border-white/15 px-3 text-xs focus:outline-none"
												>
													<option value="link">Link Langsung (Tanpa Panel)</option>
													<option value="dropdown">Sub-Menu Bertingkat (Level 2 &amp; 3)</option>
													<option value="mega">Mega Menu (Multi-Kolom + Sorotan)</option>
												</select>
											</div>
											<div>
												<label
													htmlFor="edit-menu-desc"
													className="text-portal-fg-muted mb-1 block text-xs"
												>
													Deskripsi Singkat
												</label>
												<input
													id="edit-menu-desc"
													type="text"
													value={selectedMenu.description ?? ''}
													onChange={(e) =>
														onChangeMenus(
															updateTopMenuItem(menus, selectedMenu.id, {
																description: e.target.value
															})
														)
													}
													placeholder="Deskripsi untuk panel mega-menu / indeks"
													className="bg-portal-elevated text-portal-fg placeholder:text-portal-subtle focus:border-portal-accent h-9 w-full border border-white/15 px-3 text-xs focus:outline-none"
												/>
											</div>
										</div>
									</div>

									{selectedMenu.type === 'dropdown' && (
										<div className="space-y-4">
											<p className="text-portal-accent font-mono text-[11px]">
												Daftar Sub-Menu ({selectedMenu.items?.length ?? 0})
											</p>

											<div className="space-y-3">
												{(selectedMenu.items ?? []).map((sub) => {
													const nestDraft = nestedDrafts[sub.id] ?? {
														label: '',
														href: selectedMenu.href
													};
													return (
														<div
															key={sub.id}
															className="bg-portal-elevated space-y-2.5 border border-white/10 p-3.5"
														>
															<div className="flex items-start justify-between gap-2">
																<div>
																	<p className="text-portal-fg text-xs font-semibold">
																		{sub.label}
																	</p>
																	<p className="text-portal-muted font-mono text-[10px]">
																		{sub.href}
																		{sub.description ? ` · ${sub.description}` : ''}
																	</p>
																</div>
																<button
																	type="button"
																	aria-label={`Hapus sub-menu ${sub.label}`}
																	onClick={() =>
																		onChangeMenus(deleteSubMenuItem(menus, selectedMenu.id, sub.id))
																	}
																	className="text-portal-muted hover:text-portal-danger cursor-pointer p-1"
																>
																	<RiDeleteBinLine className="h-3.5 w-3.5" aria-hidden="true" />
																</button>
															</div>

															<div className="space-y-1.5 border-t border-white/10 pt-2">
																<p className="text-portal-muted font-mono text-[10px]">
																	Sub-item Tingkat 3 ({sub.children?.length ?? 0})
																</p>
																{(sub.children ?? []).map((nest) => (
																	<div
																		key={nest.id}
																		className="text-portal-fg-secondary flex items-center justify-between gap-2 pl-2 text-xs"
																	>
																		<span>
																			→ {nest.label}{' '}
																			<span className="text-portal-subtle font-mono text-[10px]">
																				({nest.href})
																			</span>
																		</span>
																		<button
																			type="button"
																			aria-label={`Hapus sub-item ${nest.label}`}
																			onClick={() =>
																				onChangeMenus(
																					deleteNestedChildItem(
																						menus,
																						selectedMenu.id,
																						sub.id,
																						nest.id
																					)
																				)
																			}
																			className="text-portal-subtle hover:text-portal-danger cursor-pointer p-0.5"
																		>
																			<RiCloseLine className="h-3 w-3" aria-hidden="true" />
																		</button>
																	</div>
																))}

																<div className="flex gap-1.5 pt-1">
																	<input
																		type="text"
																		value={nestDraft.label}
																		onChange={(e) =>
																			setNestedDrafts((prev) => ({
																				...prev,
																				[sub.id]: { ...nestDraft, label: e.target.value }
																			}))
																		}
																		placeholder="Tambah sub-item tingkat 3..."
																		className="bg-portal-bg text-portal-fg placeholder:text-portal-subtle focus:border-portal-accent h-8 flex-1 border border-white/15 px-2.5 text-xs focus:outline-none"
																	/>
																	<button
																		type="button"
																		onClick={() => {
																			if (!nestDraft.label.trim()) return;
																			onChangeMenus(
																				addNestedChildItem(menus, selectedMenu.id, sub.id, {
																					label: nestDraft.label,
																					href: nestDraft.href || selectedMenu.href
																				})
																			);
																			setNestedDrafts((prev) => ({
																				...prev,
																				[sub.id]: { label: '', href: selectedMenu.href }
																			}));
																		}}
																		className="text-portal-fg hover:border-portal-accent inline-flex h-8 cursor-pointer items-center gap-1 border border-white/15 px-2.5 text-[11px] font-semibold"
																	>
																		<RiAddLine className="h-3 w-3" aria-hidden="true" />
																		<span>Tambah</span>
																	</button>
																</div>
															</div>
														</div>
													);
												})}
											</div>

											<div className="space-y-2 border border-dashed border-white/15 p-4">
												<p className="text-portal-fg text-xs font-semibold">Tambah Sub-Menu Baru</p>
												<div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
													<input
														type="text"
														value={subLabel}
														onChange={(e) => setSubLabel(e.target.value)}
														placeholder="Nama sub-menu..."
														className="bg-portal-elevated text-portal-fg placeholder:text-portal-subtle focus:border-portal-accent h-9 border border-white/15 px-3 text-xs focus:outline-none"
													/>
													<input
														type="text"
														list="portal-route-datalist"
														value={subHref}
														onChange={(e) => setSubHref(e.target.value)}
														placeholder="/berita"
														className="bg-portal-elevated text-portal-fg focus:border-portal-accent h-9 border border-white/15 px-3 font-mono text-xs focus:outline-none"
													/>
												</div>
												<div className="flex gap-2">
													<input
														type="text"
														value={subDesc}
														onChange={(e) => setSubDesc(e.target.value)}
														placeholder="Deskripsi singkat (opsional)"
														className="bg-portal-elevated text-portal-fg placeholder:text-portal-subtle focus:border-portal-accent h-9 flex-1 border border-white/15 px-3 text-xs focus:outline-none"
													/>
													<button
														type="button"
														onClick={() => {
															if (!subLabel.trim()) return;
															onChangeMenus(
																addSubMenuItem(menus, selectedMenu.id, {
																	label: subLabel,
																	href: subHref,
																	description: subDesc
																})
															);
															setSubLabel('');
															setSubDesc('');
														}}
														className="bg-portal-fg text-portal-bg hover:bg-portal-accent inline-flex h-9 cursor-pointer items-center gap-1 px-3.5 text-xs font-semibold"
													>
														<RiAddLine className="h-3.5 w-3.5" aria-hidden="true" />
														<span>Tambah</span>
													</button>
												</div>
											</div>
										</div>
									)}

									{selectedMenu.type === 'mega' && (
										<div className="space-y-5">
											<div className="flex flex-wrap items-center justify-between gap-2">
												<p className="text-portal-accent font-mono text-[11px]">
													Kolom Mega Menu ({selectedMenu.columns?.length ?? 0})
												</p>
												<div className="flex gap-1.5">
													<input
														type="text"
														value={colTitle}
														onChange={(e) => setColTitle(e.target.value)}
														placeholder="Judul kolom baru..."
														className="bg-portal-elevated text-portal-fg placeholder:text-portal-subtle focus:border-portal-accent h-8 w-44 border border-white/15 px-2.5 text-xs focus:outline-none"
													/>
													<button
														type="button"
														onClick={() => {
															if (!colTitle.trim()) return;
															onChangeMenus(addMegaColumn(menus, selectedMenu.id, colTitle));
															setColTitle('');
														}}
														className="text-portal-fg hover:border-portal-accent inline-flex h-8 cursor-pointer items-center gap-1 border border-white/15 px-3 text-xs font-semibold"
													>
														<RiFolderAddLine
															className="text-portal-accent h-3.5 w-3.5"
															aria-hidden="true"
														/>
														<span>Kolom Baru</span>
													</button>
												</div>
											</div>

											<div className="space-y-4">
												{(selectedMenu.columns ?? []).map((col) => {
													const draft = colItemDrafts[col.id] ?? {
														label: '',
														href: selectedMenu.href,
														description: ''
													};

													return (
														<div
															key={col.id}
															className="bg-portal-elevated space-y-3 border border-white/10 p-4"
														>
															<div className="flex items-center justify-between border-b border-white/10 pb-2">
																<span className="font-display text-portal-fg text-sm font-bold">
																	{col.title}
																</span>
																<button
																	type="button"
																	aria-label={`Hapus kolom ${col.title}`}
																	onClick={() =>
																		onChangeMenus(deleteMegaColumn(menus, selectedMenu.id, col.id))
																	}
																	className="text-portal-muted hover:text-portal-danger inline-flex cursor-pointer items-center gap-1 text-[11px]"
																>
																	<RiDeleteBinLine className="h-3 w-3" aria-hidden="true" />
																	<span>Hapus Kolom</span>
																</button>
															</div>

															<div className="space-y-2">
																{col.items.map((item) => {
																	const nestDraft = nestedDrafts[item.id] ?? {
																		label: '',
																		href: item.href
																	};
																	return (
																		<div
																			key={item.id}
																			className="bg-portal-surface space-y-1.5 border border-white/10 p-3"
																		>
																			<div className="flex items-start justify-between gap-2">
																				<div>
																					<p className="text-portal-fg text-xs font-semibold">
																						{item.label}
																					</p>
																					<p className="text-portal-muted font-mono text-[10px]">
																						{item.href}
																						{item.description ? ` · ${item.description}` : ''}
																					</p>
																				</div>
																				<button
																					type="button"
																					aria-label={`Hapus tautan ${item.label}`}
																					onClick={() =>
																						onChangeMenus(
																							deleteMegaColumnItem(
																								menus,
																								selectedMenu.id,
																								col.id,
																								item.id
																							)
																						)
																					}
																					className="text-portal-muted hover:text-portal-danger cursor-pointer p-0.5"
																				>
																					<RiDeleteBinLine
																						className="h-3.5 w-3.5"
																						aria-hidden="true"
																					/>
																				</button>
																			</div>

																			{(item.children?.length ?? 0) > 0 && (
																				<div className="space-y-1 pl-2">
																					{item.children!.map((nest) => (
																						<div
																							key={nest.id}
																							className="text-portal-fg-muted flex items-center justify-between text-[11px]"
																						>
																							<span>→ {nest.label}</span>
																							<button
																								type="button"
																								aria-label={`Hapus sub-tautan ${nest.label}`}
																								onClick={() =>
																									onChangeMenus(
																										deleteNestedChildItem(
																											menus,
																											selectedMenu.id,
																											item.id,
																											nest.id,
																											col.id
																										)
																									)
																								}
																								className="text-portal-subtle hover:text-portal-danger cursor-pointer"
																							>
																								<RiCloseLine
																									className="h-3 w-3"
																									aria-hidden="true"
																								/>
																							</button>
																						</div>
																					))}
																				</div>
																			)}

																			<div className="flex gap-1.5 pt-1">
																				<input
																					type="text"
																					value={nestDraft.label}
																					onChange={(e) =>
																						setNestedDrafts((prev) => ({
																							...prev,
																							[item.id]: {
																								...nestDraft,
																								label: e.target.value
																							}
																						}))
																					}
																					placeholder="Sub-item tingkat 3 (opsional)..."
																					className="bg-portal-elevated text-portal-fg placeholder:text-portal-subtle focus:border-portal-accent h-7 flex-1 border border-white/10 px-2 text-[11px] focus:outline-none"
																				/>
																				<button
																					type="button"
																					onClick={() => {
																						if (!nestDraft.label.trim()) return;
																						onChangeMenus(
																							addNestedChildItem(
																								menus,
																								selectedMenu.id,
																								item.id,
																								{
																									label: nestDraft.label,
																									href: nestDraft.href || item.href
																								},
																								col.id
																							)
																						);
																						setNestedDrafts((prev) => ({
																							...prev,
																							[item.id]: { label: '', href: item.href }
																						}));
																					}}
																					className="text-portal-fg-secondary hover:border-portal-accent inline-flex h-7 cursor-pointer items-center gap-1 border border-white/15 px-2 text-[10px] font-medium"
																				>
																					<RiAddLine className="h-2.5 w-2.5" aria-hidden="true" />
																					<span>Sub</span>
																				</button>
																			</div>
																		</div>
																	);
																})}
															</div>

															<div className="grid grid-cols-1 gap-1.5 pt-1 sm:grid-cols-12">
																<input
																	type="text"
																	value={draft.label}
																	onChange={(e) =>
																		setColItemDrafts((prev) => ({
																			...prev,
																			[col.id]: { ...draft, label: e.target.value }
																		}))
																	}
																	placeholder="Tambah tautan ke kolom ini..."
																	className="bg-portal-bg text-portal-fg placeholder:text-portal-subtle focus:border-portal-accent h-8 border border-white/15 px-2.5 text-xs focus:outline-none sm:col-span-5"
																/>
																<input
																	type="text"
																	list="portal-route-datalist"
																	value={draft.href}
																	onChange={(e) =>
																		setColItemDrafts((prev) => ({
																			...prev,
																			[col.id]: { ...draft, href: e.target.value }
																		}))
																	}
																	placeholder="/layanan"
																	className="bg-portal-bg text-portal-fg focus:border-portal-accent h-8 border border-white/15 px-2.5 font-mono text-xs focus:outline-none sm:col-span-4"
																/>
																<button
																	type="button"
																	onClick={() => {
																		if (!draft.label.trim()) return;
																		onChangeMenus(
																			addMegaColumnItem(menus, selectedMenu.id, col.id, {
																				label: draft.label,
																				href: draft.href,
																				description: draft.description
																			})
																		);
																		setColItemDrafts((prev) => ({
																			...prev,
																			[col.id]: {
																				label: '',
																				href: selectedMenu.href,
																				description: ''
																			}
																		}));
																	}}
																	className="bg-portal-fg text-portal-bg hover:bg-portal-accent inline-flex h-8 cursor-pointer items-center justify-center gap-1 px-2.5 text-xs font-semibold sm:col-span-3"
																>
																	<RiAddLine className="h-3 w-3" aria-hidden="true" />
																	<span>Tambah</span>
																</button>
															</div>
														</div>
													);
												})}
											</div>
										</div>
									)}

									{selectedMenu.type === 'link' && (
										<div className="bg-portal-elevated text-portal-fg-muted border border-white/10 p-4 text-xs leading-relaxed">
											Menu ini bertipe <strong className="text-portal-fg">Link Langsung</strong>.
											Ubah <strong className="text-portal-fg">Struktur Panel</strong> di atas
											menjadi <em>Sub-Menu</em> atau <em>Mega Menu</em> jika ingin menambahkan kolom
											dan tautan bertingkat.
										</div>
									)}
								</div>
							)}
						</div>
					</div>
				)}

				<datalist id="portal-route-datalist">
					{PORTAL_ROUTE_OPTIONS.map((opt) => (
						<option key={opt.value} value={opt.value}>
							{opt.label}
						</option>
					))}
				</datalist>
			</aside>
		</div>
	);
}
