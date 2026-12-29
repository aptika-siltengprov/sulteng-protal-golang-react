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
				className="nav-drawer-right flex h-full w-full max-w-lg flex-col border-l border-white/15 bg-[#0E0E11] shadow-2xl"
				onClick={(e) => e.stopPropagation()}
			>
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
						onClick={onClose}
						aria-label="Tutup panel susun blok"
						className="inline-flex h-9 w-9 cursor-pointer items-center justify-center border border-white/15 text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
					>
						<RiCloseLine className="h-4 w-4" aria-hidden="true" />
					</button>
				</div>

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

				<div className="flex-1 space-y-8 overflow-y-auto px-6 py-5">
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
												<p className="truncate text-xs font-semibold text-[#F4F4F0]">{meta.name}</p>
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

					<div className="space-y-3 border-t border-white/10 pt-6">
						<div className="flex items-baseline justify-between">
							<h3 className="font-mono text-xs font-semibold text-[#F4F4F0]">
								Tambah Blok dari Katalog ({PAGE_BLOCK_CATALOG.length} Modul)
							</h3>
							<button
								type="button"
								onClick={() => {
									onClose();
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
	);
}
