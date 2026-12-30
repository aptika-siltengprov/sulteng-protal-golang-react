import {
	RiAddLine,
	RiArrowDownLine,
	RiArrowLeftRightLine,
	RiArrowUpLine,
	RiCloseLine,
	RiDeleteBinLine,
	RiRefreshLine,
	RiShuffleLine
} from '@remixicon/react';
import {
	type DynamicPageDensity,
	type DynamicPageDocument,
	getBlockCatalogMeta
} from '../model.page-blocks';
import { PAGE_BLOCK_CATALOG, type PageBlockType } from '../model.page-blocks-data';
import type { PortalRoute } from '../model.types';

interface ComposerDrawerProps {
	pageDoc: DynamicPageDocument;
	density: DynamicPageDensity;
	onClose: () => void;
	onChangeTopicMode: (mode: string) => void;
	onRandomizePage: (overrideTopicMode?: string, overrideDensity?: DynamicPageDensity) => void;
	onAddBlock: (type: PageBlockType) => void;
	onRemoveBlock: (blockId: string) => void;
	onMoveBlock: (blockId: string, direction: 'up' | 'down') => void;
	onCycleBlockContent: (blockId: string) => void;
	onFlipSplitBlock: (blockId: string) => void;
	onNavigate: (route: PortalRoute) => void;
}

export function ComposerDrawer({
	pageDoc,
	density,
	onClose,
	onChangeTopicMode,
	onRandomizePage,
	onAddBlock,
	onRemoveBlock,
	onMoveBlock,
	onCycleBlockContent,
	onFlipSplitBlock,
	onNavigate
}: ComposerDrawerProps) {
	return (
		<div
			role="dialog"
			aria-modal="true"
			aria-label="Susun dan campur blok halaman dinamis"
			className="nav-backdrop-enter fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
			onClick={onClose}
		>
			<div
				className="nav-drawer-right bg-portal-surface flex h-full w-full max-w-lg flex-col border-l border-white/15 shadow-2xl"
				onClick={(e) => e.stopPropagation()}
			>
				<div className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-4">
					<div>
						<p className="text-portal-accent font-mono text-[11px]">
							Komposer Blok · {pageDoc.blocks.length} Aktif
						</p>
						<h2 className="font-display text-portal-fg text-lg font-bold">
							Susun &amp; Campur Blok Halaman
						</h2>
					</div>
					<button
						type="button"
						onClick={onClose}
						aria-label="Tutup panel susun blok"
						className="text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-white/15 transition-colors"
					>
						<RiCloseLine className="h-4 w-4" aria-hidden="true" />
					</button>
				</div>

				<div className="bg-portal-elevated flex flex-wrap items-center gap-2 border-b border-white/10 px-6 py-3">
					<button
						type="button"
						onClick={() => onRandomizePage('random', density)}
						className="bg-portal-accent text-portal-bg hover:bg-portal-accent-hover inline-flex h-9 cursor-pointer items-center gap-1.5 px-3.5 text-xs font-semibold whitespace-nowrap"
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
						className="bg-portal-bg text-portal-fg hover:border-portal-accent inline-flex h-9 cursor-pointer items-center gap-1.5 border border-white/15 px-3.5 text-xs font-medium whitespace-nowrap"
					>
						<RiRefreshLine className="text-portal-accent h-3.5 w-3.5" aria-hidden="true" />
						<span>Campur Lintas Topik</span>
					</button>
				</div>

				<div className="flex-1 space-y-8 overflow-y-auto px-6 py-5">
					<div className="space-y-3">
						<div className="flex items-baseline justify-between">
							<h3 className="text-portal-fg font-mono text-xs font-semibold">
								Urutan Blok di Halaman ({pageDoc.blocks.length})
							</h3>
							<span className="text-portal-muted font-mono text-[11px]">Atas ke Bawah</span>
						</div>

						{pageDoc.blocks.length === 0 ? (
							<p className="bg-portal-bg text-portal-muted border border-white/10 p-4 text-xs">
								Tidak ada blok aktif. Tambahkan blok dari daftar di bawah.
							</p>
						) : (
							<ol className="space-y-2" data-testid="active-blocks-sequence">
								{pageDoc.blocks.map((block, idx) => {
									const meta = getBlockCatalogMeta(block.type);
									return (
										<li
											key={block.id}
											className="bg-portal-bg flex items-center justify-between gap-2 border border-white/10 px-3.5 py-2.5"
										>
											<div className="min-w-0">
												<p className="text-portal-muted font-mono text-[11px] tabular-nums">
													<span className="text-portal-accent">
														{String(idx + 1).padStart(2, '0')}.
													</span>{' '}
													{meta.category}
												</p>
												<p className="text-portal-fg truncate text-xs font-semibold">{meta.name}</p>
											</div>

											<div className="flex shrink-0 items-center gap-1">
												{block.type === 'split-feature' && (
													<button
														type="button"
														onClick={() => onFlipSplitBlock(block.id)}
														aria-label={`Balik posisi foto blok ${meta.name} urutan ${idx + 1}`}
														title="Balik posisi media kiri/kanan"
														className="text-portal-fg-muted hover:border-portal-accent hover:text-portal-fg inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-white/10"
													>
														<RiArrowLeftRightLine className="h-3.5 w-3.5" aria-hidden="true" />
													</button>
												)}
												<button
													type="button"
													onClick={() => onCycleBlockContent(block.id)}
													aria-label={`Ganti isi topik blok ${meta.name} urutan ${idx + 1}`}
													title="Ganti isi konten ke topik lain"
													className="text-portal-fg-muted hover:border-portal-accent hover:text-portal-fg inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-white/10"
												>
													<RiRefreshLine className="h-3.5 w-3.5" aria-hidden="true" />
												</button>
												<button
													type="button"
													disabled={idx === 0}
													onClick={() => onMoveBlock(block.id, 'up')}
													aria-label={`Naikkan blok ${meta.name} urutan ${idx + 1}`}
													className="text-portal-fg-muted hover:text-portal-fg inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-white/10 hover:border-white/35 disabled:opacity-30"
												>
													<RiArrowUpLine className="h-3.5 w-3.5" aria-hidden="true" />
												</button>
												<button
													type="button"
													disabled={idx === pageDoc.blocks.length - 1}
													onClick={() => onMoveBlock(block.id, 'down')}
													aria-label={`Turunkan blok ${meta.name} urutan ${idx + 1}`}
													className="text-portal-fg-muted hover:text-portal-fg inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-white/10 hover:border-white/35 disabled:opacity-30"
												>
													<RiArrowDownLine className="h-3.5 w-3.5" aria-hidden="true" />
												</button>
												<button
													type="button"
													onClick={() => onRemoveBlock(block.id)}
													aria-label={`Hapus blok ${meta.name} urutan ${idx + 1}`}
													className="text-portal-fg-muted hover:border-portal-accent hover:text-portal-accent inline-flex h-8 w-8 cursor-pointer items-center justify-center border border-white/10"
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

					<div className="space-y-3 border-t border-white/10 pt-6">
						<div className="flex items-baseline justify-between">
							<h3 className="text-portal-fg font-mono text-xs font-semibold">
								Tambah Blok dari Katalog ({PAGE_BLOCK_CATALOG.length} Modul)
							</h3>
							<button
								type="button"
								onClick={() => {
									onClose();
									onNavigate('/blok');
								}}
								className="text-portal-accent hover:text-portal-accent-hover cursor-pointer font-mono text-[11px]"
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
									className="group bg-portal-bg hover:border-portal-accent hover:bg-portal-elevated flex cursor-pointer flex-col justify-between gap-2 border border-white/10 p-3 text-left transition-colors"
								>
									<div className="flex items-center justify-between gap-2">
										<span className="text-portal-muted font-mono text-[11px] tabular-nums">
											{entry.index} · {entry.category}
										</span>
										<RiAddLine
											className="text-portal-muted group-hover:text-portal-accent h-3.5 w-3.5 transition-colors"
											aria-hidden="true"
										/>
									</div>
									<span className="text-portal-fg text-xs font-semibold">{entry.name}</span>
								</button>
							))}
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
