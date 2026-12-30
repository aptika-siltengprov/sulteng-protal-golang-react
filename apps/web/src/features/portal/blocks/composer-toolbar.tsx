import {
	RiEqualizerLine,
	RiEyeLine,
	RiEyeOffLine,
	RiLayoutGridLine,
	RiShuffleLine
} from '@remixicon/react';
import type { DynamicPageDensity } from '../model.page-blocks';
import { INFORMATIVE_TOPIC_PACKS } from '../model.page-blocks-data';
import type { PortalRoute } from '../model.types';

const DENSITY_OPTIONS: ReadonlyArray<{ id: DynamicPageDensity; label: string }> = [
	{ id: 'compact', label: '4 Blok' },
	{ id: 'standard', label: '6 Blok' },
	{ id: 'complete', label: '8 Blok' }
];

interface ComposerToolbarProps {
	pureBlocksOnly: boolean;
	totalBlocks: number;
	topicLabel: string;
	density: DynamicPageDensity;
	topicMode: string;
	onChangeDensity: (density: DynamicPageDensity) => void;
	onChangeTopicMode: (mode: string) => void;
	onRandomizePage: (overrideTopicMode?: string, overrideDensity?: DynamicPageDensity) => void;
	onOpenDrawer: () => void;
	onTogglePureBlocksOnly: (next: boolean) => void;
	onNavigate: (route: PortalRoute) => void;
}

export function ComposerToolbar({
	pureBlocksOnly,
	totalBlocks,
	topicLabel,
	density,
	topicMode,
	onChangeDensity,
	onChangeTopicMode,
	onRandomizePage,
	onOpenDrawer,
	onTogglePureBlocksOnly,
	onNavigate
}: ComposerToolbarProps) {
	if (pureBlocksOnly) {
		return (
			<div
				data-testid="pure-blocks-restore-bar"
				className="bg-portal-surface-hover/95 fixed bottom-4 left-4 z-40 flex items-center gap-1.5 border border-white/15 p-1 shadow-2xl shadow-black/80 backdrop-blur-xl sm:bottom-6 sm:left-6"
			>
				<button
					type="button"
					onClick={() => onRandomizePage()}
					className="bg-portal-accent text-portal-bg hover:bg-portal-accent-hover inline-flex h-9 cursor-pointer items-center gap-1.5 px-3 text-xs font-semibold whitespace-nowrap transition-colors"
				>
					<RiShuffleLine className="h-3.5 w-3.5" aria-hidden="true" />
					<span>Acak</span>
				</button>
				<button
					type="button"
					onClick={() => onTogglePureBlocksOnly(false)}
					className="text-portal-fg inline-flex h-9 cursor-pointer items-center gap-1.5 px-3 text-xs font-medium whitespace-nowrap transition-colors hover:bg-white/[0.06]"
				>
					<RiEyeOffLine className="text-portal-muted h-3.5 w-3.5" aria-hidden="true" />
					<span>Buka Pengatur Blok</span>
				</button>
			</div>
		);
	}

	return (
		<section
			aria-label="Pengatur halaman dinamis berbasis blok"
			data-testid="dynamic-composer-toolbar"
			className="bg-portal-surface-hover border-b border-white/15"
		>
			<div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-3 px-4 py-3 sm:px-6 lg:px-10 xl:flex-row xl:items-center">
				<div className="text-portal-muted flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs">
					<span className="text-portal-accent font-semibold whitespace-nowrap">
						Halaman Dinamis
					</span>
					<span aria-hidden="true">·</span>
					<span className="text-portal-fg whitespace-nowrap tabular-nums">
						{totalBlocks} Blok Aktif
					</span>
					<span aria-hidden="true" className="hidden sm:inline">
						·
					</span>
					<span className="text-portal-fg-muted hidden truncate sm:inline">{topicLabel}</span>
				</div>

				<div className="flex shrink-0 flex-wrap items-center gap-2">
					<button
						type="button"
						onClick={() => onRandomizePage()}
						className="bg-portal-accent text-portal-bg hover:bg-portal-accent-hover inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 px-3.5 text-xs font-semibold whitespace-nowrap transition-colors"
					>
						<RiShuffleLine className="h-3.5 w-3.5" aria-hidden="true" />
						<span>Acak Halaman</span>
					</button>

					<button
						type="button"
						onClick={onOpenDrawer}
						className="bg-portal-bg text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-semibold whitespace-nowrap transition-colors"
					>
						<RiEqualizerLine className="text-portal-accent h-3.5 w-3.5" aria-hidden="true" />
						<span>Susun Blok</span>
					</button>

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
						className="bg-portal-bg text-portal-fg focus:border-portal-accent h-9 max-w-[200px] cursor-pointer border border-white/15 px-2.5 text-xs focus:outline-none sm:max-w-none"
					>
						<option value="random">Acak Topik Otomatis</option>
						<option value="mixed">Campur Lintas Topik</option>
						{INFORMATIVE_TOPIC_PACKS.map((pack) => (
							<option key={pack.id} value={pack.id}>
								Topik: {pack.label}
							</option>
						))}
					</select>

					<div
						role="group"
						aria-label="Jumlah blok acak"
						className="bg-portal-bg flex items-center border border-white/15 p-0.5"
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
											? 'bg-portal-fg text-portal-bg font-semibold'
											: 'text-portal-fg-muted hover:text-portal-fg'
									}`}
								>
									{option.label}
								</button>
							);
						})}
					</div>

					<button
						type="button"
						onClick={() => onNavigate('/blok')}
						className="bg-portal-bg text-portal-fg-secondary hover:text-portal-fg inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-medium whitespace-nowrap transition-colors hover:border-white/40"
					>
						<RiLayoutGridLine className="text-portal-muted h-3.5 w-3.5" aria-hidden="true" />
						<span>Semua Blok</span>
					</button>

					<button
						type="button"
						onClick={() => onTogglePureBlocksOnly(true)}
						title="Sembunyikan bilah pengatur untuk melihat halaman blok murni"
						className="bg-portal-bg text-portal-fg-muted hover:text-portal-fg inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-medium whitespace-nowrap transition-colors hover:border-white/40"
					>
						<RiEyeLine className="h-3.5 w-3.5" aria-hidden="true" />
						<span>Hanya Blok</span>
					</button>
				</div>
			</div>
		</section>
	);
}
