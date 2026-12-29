import { useMemo, useState } from 'react';
import {
	RiArrowDownLine,
	RiArrowLeftRightLine,
	RiArrowUpLine,
	RiEyeLine,
	RiEyeOffLine,
	RiLayoutGridLine,
	RiAddLine,
	RiRefreshLine,
	RiShuffleLine,
	RiEqualizerLine,
	RiDeleteBinLine,
	RiCloseLine
} from '@remixicon/react';
import type { PortalRoute } from '../model.types';
import {
	INFORMATIVE_TOPIC_PACKS,
	PAGE_BLOCK_CATALOG,
	PageBlockType
} from '../model.page-blocks-data';
import {
	DynamicPageDensity,
	DynamicPageDocument,
	getBlockCatalogMeta,
	summarizePageBlocks
} from '../model.page-blocks';
import { DynamicPageBlockRenderer } from './dynamic-page-block-renderer';

interface DynamicComposerPageProps {
	pageDoc: DynamicPageDocument;
	density: DynamicPageDensity;
	topicMode: string;
	onChangeDensity: (density: DynamicPageDensity) => void;
	onChangeTopicMode: (mode: string) => void;
	onRandomizePage: (overrideTopicMode?: string, overrideDensity?: DynamicPageDensity) => void;
	onAddBlock: (type: PageBlockType) => void;
	onRemoveBlock: (blockId: string) => void;
	onMoveBlock: (blockId: string, direction: 'up' | 'down') => void;
	onCycleBlockContent: (blockId: string) => void;
	onFlipSplitBlock: (blockId: string) => void;
	onNavigate: (route: PortalRoute) => void;
}

const DENSITY_OPTIONS: ReadonlyArray<{ id: DynamicPageDensity; label: string }> = [
	{ id: 'compact', label: '4 Blok' },
	{ id: 'standard', label: '6 Blok' },
	{ id: 'complete', label: '8 Blok' }
];

export function DynamicComposerPage({
	pageDoc,
	density,
	topicMode,
	onChangeDensity,
	onChangeTopicMode,
	onRandomizePage,
	onAddBlock,
	onRemoveBlock,
	onMoveBlock,
	onCycleBlockContent,
	onFlipSplitBlock,
	onNavigate
}: DynamicComposerPageProps) {
	const [drawerOpen, setDrawerOpen] = useState(false);
	const [pureBlocksOnly, setPureBlocksOnly] = useState(false);

	const summary = useMemo(() => summarizePageBlocks(pageDoc.blocks), [pageDoc.blocks]);

	return (
		<div data-testid="dynamic-composer-page" className="relative">
			{/* Compact Architectural Composer Bar (collapsible into 100% pure-block reading view) */}
			{!pureBlocksOnly ? (
				<section
					aria-label="Pengatur halaman dinamis berbasis blok"
					data-testid="dynamic-composer-toolbar"
					className="border-b border-white/15 bg-[#111114]"
				>
					<div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-3 px-4 py-3 sm:px-6 lg:px-10 xl:flex-row xl:items-center">
						<div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs text-[#8E8E95]">
							<span className="font-semibold whitespace-nowrap text-[#FF4D24]">
								Halaman Dinamis
							</span>
							<span aria-hidden="true">·</span>
							<span className="whitespace-nowrap text-[#F4F4F0] tabular-nums">
								{summary.totalBlocks} Blok Aktif
							</span>
							<span aria-hidden="true" className="hidden sm:inline">
								·
							</span>
							<span className="hidden truncate text-[#A1A1AA] sm:inline">{pageDoc.topicLabel}</span>
						</div>

						<div className="flex shrink-0 flex-wrap items-center gap-2">
							{/* Primary Action: Randomize Page */}
							<button
								type="button"
								onClick={() => onRandomizePage()}
								className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 bg-[#FF4D24] px-3.5 text-xs font-semibold whitespace-nowrap text-[#0B0B0C] transition-colors hover:bg-[#FF623D]"
							>
								<RiShuffleLine className="h-3.5 w-3.5" aria-hidden="true" />
								<span>Acak Halaman</span>
							</button>

							{/* Mix / Customize Blocks Drawer Trigger */}
							<button
								type="button"
								onClick={() => setDrawerOpen(true)}
								className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 bg-[#0B0B0C] px-3 text-xs font-semibold whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
							>
								<RiEqualizerLine className="h-3.5 w-3.5 text-[#FF4D24]" aria-hidden="true" />
								<span>Susun Blok</span>
							</button>

							{/* Topic selector */}
							<label htmlFor="dynamic-topic-select" className="sr-only">
								Pilih sumber topik blok
							</label>
							<select
								id="dynamic-topic-select"
								value={topicMode}
								onChange={(e) => {
									const nextMode = e.target.value;
									onChangeTopicMode(nextMode);
									onRandomizePage(nextMode, density);
								}}
								className="h-9 max-w-[200px] cursor-pointer border border-white/15 bg-[#0B0B0C] px-2.5 text-xs text-[#F4F4F0] focus:border-[#FF4D24] focus:outline-none sm:max-w-none"
							>
								<option value="random">Acak Topik Otomatis</option>
								<option value="mixed">Campur Lintas Topik</option>
								{INFORMATIVE_TOPIC_PACKS.map((pack) => (
									<option key={pack.id} value={pack.id}>
										Topik: {pack.label}
									</option>
								))}
							</select>

							{/* Block count density selector */}
							<div
								role="group"
								aria-label="Jumlah blok acak"
								className="flex items-center border border-white/15 bg-[#0B0B0C] p-0.5"
							>
								{DENSITY_OPTIONS.map((option) => {
									const isSelected = density === option.id;
									return (
										<button
											key={option.id}
											type="button"
											aria-pressed={isSelected}
											onClick={() => {
												onChangeDensity(option.id);
												onRandomizePage(topicMode, option.id);
											}}
											className={`h-8 cursor-pointer px-2 font-mono text-[11px] font-medium whitespace-nowrap transition-colors ${
												isSelected
													? 'bg-[#F4F4F0] font-semibold text-[#0B0B0C]'
													: 'text-[#A1A1AA] hover:text-[#F4F4F0]'
											}`}
										>
											{option.label}
										</button>
									);
								})}
							</div>

							{/* Dedicated All Blocks Showcase Link */}
							<button
								type="button"
								onClick={() => onNavigate('/blok')}
								className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 bg-[#0B0B0C] px-3 text-xs font-medium whitespace-nowrap text-[#D4D4D8] transition-colors hover:border-white/40 hover:text-[#F4F4F0]"
							>
								<RiLayoutGridLine className="h-3.5 w-3.5 text-[#8E8E95]" aria-hidden="true" />
								<span>Semua Blok</span>
							</button>

							{/* Pure Blocks-Only View Toggle */}
							<button
								type="button"
								onClick={() => setPureBlocksOnly(true)}
								title="Sembunyikan bilah pengatur untuk melihat halaman blok murni"
								className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 bg-[#0B0B0C] px-3 text-xs font-medium whitespace-nowrap text-[#A1A1AA] transition-colors hover:border-white/40 hover:text-[#F4F4F0]"
							>
								<RiEyeLine className="h-3.5 w-3.5" aria-hidden="true" />
								<span>Hanya Blok</span>
							</button>
						</div>
					</div>
				</section>
			) : (
				/* Unobtrusive floating restore bar in Pure Blocks-Only mode */
				<div
					data-testid="pure-blocks-restore-bar"
					className="fixed bottom-4 left-4 z-40 flex items-center gap-1.5 border border-white/15 bg-[#121216]/95 p-1 shadow-2xl shadow-black/80 backdrop-blur-xl sm:bottom-6 sm:left-6"
				>
					<button
						type="button"
						onClick={() => onRandomizePage()}
						className="inline-flex h-9 cursor-pointer items-center gap-1.5 bg-[#FF4D24] px-3 text-xs font-semibold whitespace-nowrap text-[#0B0B0C] transition-colors hover:bg-[#FF623D]"
					>
						<RiShuffleLine className="h-3.5 w-3.5" aria-hidden="true" />
						<span>Acak</span>
					</button>
					<button
						type="button"
						onClick={() => setPureBlocksOnly(false)}
						className="inline-flex h-9 cursor-pointer items-center gap-1.5 px-3 text-xs font-medium whitespace-nowrap text-[#F4F4F0] transition-colors hover:bg-white/[0.06]"
					>
						<RiEyeOffLine className="h-3.5 w-3.5 text-[#8E8E95]" aria-hidden="true" />
						<span>Buka Pengatur Blok</span>
					</button>
				</div>
			)}

			{/* PURE BLOCK CANVAS — ONLY BLOCKS */}
			{pageDoc.blocks.length === 0 ? (
				<section className="border-b border-white/10 bg-[#0B0B0C]">
					<div className="mx-auto max-w-[1440px] px-6 py-24 text-center lg:px-10">
						<p className="font-mono text-xs text-[#FF4D24]">Kanvas Halaman Kosong</p>
						<h1 className="font-display mt-2 text-2xl font-bold text-[#F4F4F0]">
							Belum ada blok pada halaman dinamis ini
						</h1>
						<p className="mx-auto mt-2 max-w-md text-sm text-[#8E8E95]">
							Acak halaman otomatis atau tambahkan blok dari katalog untuk mulai membangun halaman
							informatif.
						</p>
						<div className="mt-6 flex flex-wrap items-center justify-center gap-3">
							<button
								type="button"
								onClick={() => onRandomizePage()}
								className="inline-flex h-10 cursor-pointer items-center gap-2 bg-[#FF4D24] px-5 text-xs font-semibold text-[#0B0B0C] transition-colors hover:bg-[#FF623D]"
							>
								<RiShuffleLine className="h-4 w-4" aria-hidden="true" />
								<span>Acak Halaman Baru</span>
							</button>
							<button
								type="button"
								onClick={() => setDrawerOpen(true)}
								className="inline-flex h-10 cursor-pointer items-center gap-2 border border-white/15 bg-[#131316] px-5 text-xs font-semibold text-[#F4F4F0] hover:border-[#FF4D24]"
							>
								<RiAddLine className="h-4 w-4" aria-hidden="true" />
								<span>Pilih Blok Manual</span>
							</button>
						</div>
					</div>
				</section>
			) : (
				<DynamicPageBlockRenderer blocks={pageDoc.blocks} onNavigateRoute={onNavigate} />
			)}

			{/* Slide-Over Block Mixer Drawer ("Susun & Campur Blok") */}
			{drawerOpen && (
				<div
					role="dialog"
					aria-modal="true"
					aria-label="Susun dan campur blok halaman dinamis"
					className="nav-backdrop-enter fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
					onClick={() => setDrawerOpen(false)}
				>
					<div
						className="nav-drawer-right flex h-full w-full max-w-lg flex-col border-l border-white/15 bg-[#0E0E11] shadow-2xl"
						onClick={(e) => e.stopPropagation()}
					>
						{/* Drawer header */}
						<div className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-4">
							<div>
								<p className="font-mono text-[11px] text-[#FF4D24]">
									Komposer Blok · {pageDoc.blocks.length} Aktif
								</p>
								<h2 className="font-display text-lg font-bold text-[#F4F4F0]">
									Susun &amp; Campur Blok Halaman
								</h2>
							</div>
							<button
								type="button"
								onClick={() => setDrawerOpen(false)}
								aria-label="Tutup panel susun blok"
								className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-white/15 text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
							>
								<RiCloseLine className="h-4 w-4" aria-hidden="true" />
							</button>
						</div>

						{/* Quick randomize strip inside drawer */}
						<div className="flex flex-wrap items-center gap-2 border-b border-white/10 bg-[#131316] px-6 py-3">
							<button
								type="button"
								onClick={() => onRandomizePage('random', density)}
								className="inline-flex h-9 cursor-pointer items-center gap-1.5 bg-[#FF4D24] px-3.5 text-xs font-semibold whitespace-nowrap text-[#0B0B0C] hover:bg-[#FF623D]"
							>
								<RiShuffleLine className="h-3.5 w-3.5" aria-hidden="true" />
								<span>Acak Ulang</span>
							</button>
							<button
								type="button"
								onClick={() => {
									onChangeTopicMode('mixed');
									onRandomizePage('mixed', density);
								}}
								className="inline-flex h-9 cursor-pointer items-center gap-1.5 border border-white/15 bg-[#0B0B0C] px-3.5 text-xs font-medium whitespace-nowrap text-[#F4F4F0] hover:border-[#FF4D24]"
							>
								<RiRefreshLine className="h-3.5 w-3.5 text-[#FF4D24]" aria-hidden="true" />
								<span>Campur Lintas Topik</span>
							</button>
						</div>

						{/* Scrollable body: Active sequence + Add block catalog */}
						<div className="flex-1 space-y-8 overflow-y-auto px-6 py-5">
							{/* Active Blocks Sequence */}
							<div className="space-y-3">
								<div className="flex items-baseline justify-between">
									<h3 className="font-mono text-xs font-semibold text-[#F4F4F0]">
										Urutan Blok di Halaman ({pageDoc.blocks.length})
									</h3>
									<span className="font-mono text-[11px] text-[#8E8E95]">Atas ke Bawah</span>
								</div>

								{pageDoc.blocks.length === 0 ? (
									<p className="border border-white/10 bg-[#0B0B0C] p-4 text-xs text-[#8E8E95]">
										Tidak ada blok aktif. Tambahkan blok dari daftar di bawah.
									</p>
								) : (
									<ol className="space-y-2" data-testid="active-blocks-sequence">
										{pageDoc.blocks.map((block, idx) => {
											const meta = getBlockCatalogMeta(block.type);
											return (
												<li
													key={block.id}
													className="flex items-center justify-between gap-2 border border-white/10 bg-[#0B0B0C] px-3.5 py-2.5"
												>
													<div className="min-w-0">
														<p className="font-mono text-[11px] text-[#8E8E95] tabular-nums">
															<span className="text-[#FF4D24]">
																{String(idx + 1).padStart(2, '0')}.
															</span>{' '}
															{meta.category}
														</p>
														<p className="truncate text-xs font-semibold text-[#F4F4F0]">
															{meta.name}
														</p>
													</div>

													<div className="flex shrink-0 items-center gap-1">
														{block.type === 'split-feature' && (
															<button
																type="button"
																onClick={() => onFlipSplitBlock(block.id)}
																aria-label={`Balik posisi foto blok ${meta.name} urutan ${idx + 1}`}
																title="Balik posisi media kiri/kanan"
																className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-white/10 text-[#A1A1AA] hover:border-[#FF4D24] hover:text-[#F4F4F0]"
															>
																<RiArrowLeftRightLine className="h-3.5 w-3.5" aria-hidden="true" />
															</button>
														)}
														<button
															type="button"
															onClick={() => onCycleBlockContent(block.id)}
															aria-label={`Ganti isi topik blok ${meta.name} urutan ${idx + 1}`}
															title="Ganti isi konten ke topik lain"
															className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-white/10 text-[#A1A1AA] hover:border-[#FF4D24] hover:text-[#F4F4F0]"
														>
															<RiRefreshLine className="h-3.5 w-3.5" aria-hidden="true" />
														</button>
														<button
															type="button"
															disabled={idx === 0}
															onClick={() => onMoveBlock(block.id, 'up')}
															aria-label={`Naikkan blok ${meta.name} urutan ${idx + 1}`}
															className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-white/10 text-[#A1A1AA] hover:border-white/35 hover:text-[#F4F4F0] disabled:opacity-30"
														>
															<RiArrowUpLine className="h-3.5 w-3.5" aria-hidden="true" />
														</button>
														<button
															type="button"
															disabled={idx === pageDoc.blocks.length - 1}
															onClick={() => onMoveBlock(block.id, 'down')}
															aria-label={`Turunkan blok ${meta.name} urutan ${idx + 1}`}
															className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-white/10 text-[#A1A1AA] hover:border-white/35 hover:text-[#F4F4F0] disabled:opacity-30"
														>
															<RiArrowDownLine className="h-3.5 w-3.5" aria-hidden="true" />
														</button>
														<button
															type="button"
															onClick={() => onRemoveBlock(block.id)}
															aria-label={`Hapus blok ${meta.name} urutan ${idx + 1}`}
															className="inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-white/10 text-[#A1A1AA] hover:border-[#FF4D24] hover:text-[#FF4D24]"
														>
															<RiDeleteBinLine className="h-3.5 w-3.5" aria-hidden="true" />
														</button>
													</div>
												</li>
											);
										})}
									</ol>
								)}
							</div>

							{/* Add Any Block from Catalog */}
							<div className="space-y-3 border-t border-white/10 pt-6">
								<div className="flex items-baseline justify-between">
									<h3 className="font-mono text-xs font-semibold text-[#F4F4F0]">
										Tambah Blok dari Katalog ({PAGE_BLOCK_CATALOG.length} Modul)
									</h3>
									<button
										type="button"
										onClick={() => {
											setDrawerOpen(false);
											onNavigate('/blok');
										}}
										className="cursor-pointer font-mono text-[11px] text-[#FF4D24] hover:text-[#FF623D]"
									>
										Lihat Pratinjau Penuh
									</button>
								</div>

								<div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
									{PAGE_BLOCK_CATALOG.map((entry) => (
										<button
											key={entry.type}
											type="button"
											onClick={() => onAddBlock(entry.type)}
											className="group flex cursor-pointer flex-col justify-between gap-2 border border-white/10 bg-[#0B0B0C] p-3 text-left transition-colors hover:border-[#FF4D24] hover:bg-[#131316]"
										>
											<div className="flex items-center justify-between gap-2">
												<span className="font-mono text-[11px] text-[#8E8E95] tabular-nums">
													{entry.index} · {entry.category}
												</span>
												<RiAddLine
													className="h-3.5 w-3.5 text-[#8E8E95] transition-colors group-hover:text-[#FF4D24]"
													aria-hidden="true"
												/>
											</div>
											<span className="text-xs font-semibold text-[#F4F4F0]">{entry.name}</span>
										</button>
									))}
								</div>
							</div>
						</div>
					</div>
				</div>
			)}
		</div>
	);
}
