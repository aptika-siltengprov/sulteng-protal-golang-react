import { RiArrowLeftRightLine, RiCloseLine, RiEqualizerLine } from '@remixicon/react';
import { toggleNavVariant, type NavVariantId } from '../model.nav-menu';

interface FloatingNavbarSwitcherProps {
	activeVariant: NavVariantId;
	onSelectVariant: (variant: NavVariantId) => void;
	onOpenManager: () => void;
	customRouteNotice: { label: string; href: string } | null;
	onDismissNotice: () => void;
}

export function FloatingNavbarSwitcher({
	activeVariant,
	onSelectVariant,
	onOpenManager,
	customRouteNotice,
	onDismissNotice
}: FloatingNavbarSwitcherProps) {
	const isPriorityRail = activeVariant === 'priority-rail';
	const nextVariant = toggleNavVariant(activeVariant);
	const nextLabel = nextVariant === 'priority-rail' ? '01 · Priority+ Rail' : '04 · Master Index';

	return (
		<div
			data-testid="floating-navbar-switcher"
			className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-2.5 sm:right-6 sm:bottom-6"
		>
			{customRouteNotice && (
				<div
					role="status"
					className="nav-panel-enter flex max-w-[320px] items-center justify-between gap-3 border border-[#FF4D24]/45 bg-[#161110]/95 px-3.5 py-2 text-xs text-[#F4F4F0] shadow-xl shadow-black/70 backdrop-blur-xl"
				>
					<span className="truncate">
						Rute CMS: <strong>{customRouteNotice.label}</strong>{' '}
						<span className="font-mono text-[#FF4D24]">({customRouteNotice.href})</span>
					</span>
					<button
						type="button"
						onClick={onDismissNotice}
						aria-label="Tutup pemberitahuan rute kustom"
						className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center text-[#A1A1AA] transition-colors hover:text-[#F4F4F0]"
					>
						<RiCloseLine className="h-3.5 w-3.5" aria-hidden="true" />
					</button>
				</div>
			)}

			<div className="flex items-center border border-white/15 bg-[#121216]/94 p-1 shadow-2xl shadow-black/80 backdrop-blur-xl">
				<button
					type="button"
					onClick={() => onSelectVariant(nextVariant)}
					aria-label={`Ganti desain navbar ke ${nextLabel}`}
					title={`Klik untuk beralih ke ${nextLabel}`}
					className="group flex h-10 cursor-pointer items-center gap-2.5 pr-3 pl-1 text-left transition-colors hover:bg-white/[0.04]"
				>
					<span
						aria-hidden="true"
						className="relative grid h-8 w-[68px] grid-cols-2 items-center border border-white/10 bg-[#0B0B0C] p-0.5 font-mono text-[11px] font-semibold tabular-nums"
					>
						<span
							className="pointer-events-none absolute top-0.5 bottom-0.5 left-0.5 w-[calc(50%-2px)] bg-[#FF4D24] transition-transform duration-200 ease-out"
							style={{
								transform: isPriorityRail ? 'translate3d(0, 0, 0)' : 'translate3d(100%, 0, 0)'
							}}
						/>
						<span
							className={`relative z-10 text-center transition-colors duration-200 ${
								isPriorityRail ? 'text-[#0B0B0C]' : 'text-[#8E8E95]'
							}`}
						>
							01
						</span>
						<span
							className={`relative z-10 text-center transition-colors duration-200 ${
								!isPriorityRail ? 'text-[#0B0B0C]' : 'text-[#8E8E95]'
							}`}
						>
							04
						</span>
					</span>

					<span className="flex flex-col leading-none">
						<span className="font-mono text-[9px] tracking-wider text-[#8E8E95] uppercase">
							Navbar Aktif
						</span>
						<span className="mt-0.5 text-xs font-semibold whitespace-nowrap text-[#F4F4F0]">
							{isPriorityRail ? 'Priority+ Rail' : 'Master Index'}
						</span>
					</span>

					<RiArrowLeftRightLine
						className="h-3.5 w-3.5 text-[#FF4D24] transition-transform duration-200 group-hover:scale-110"
						aria-hidden="true"
					/>
				</button>

				<span aria-hidden="true" className="mx-0.5 h-6 w-px bg-white/12" />

				<button
					type="button"
					onClick={onOpenManager}
					aria-label="Kelola Menu (CMS)"
					title="Kelola Menu & Sub-Menu (CMS)"
					className="inline-flex h-10 cursor-pointer items-center gap-1.5 px-2.5 text-xs font-semibold text-[#D4D4D8] transition-colors hover:bg-white/[0.06] hover:text-[#F4F4F0] sm:px-3"
				>
					<RiEqualizerLine className="h-3.5 w-3.5 text-[#FF4D24]" aria-hidden="true" />
					<span className="hidden whitespace-nowrap sm:inline">Kelola Menu</span>
				</button>
			</div>
		</div>
	);
}
