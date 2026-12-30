import { GOV_IMAGES } from '@/components/portal';
import { VISION_MISSION } from './model.mock';
import { ResilientImage } from '@/components/portal';

export function ProfileVisionSection() {
	return (
		<section aria-labelledby="visi-misi-heading" className="border-b border-white/10">
			<div className="mx-auto grid max-w-[1440px] grid-cols-1 lg:grid-cols-12">
				<div className="bg-portal-surface flex flex-col justify-between gap-8 border-b border-white/10 px-6 py-14 lg:col-span-5 lg:border-r lg:border-b-0 lg:px-10 lg:py-16">
					<div className="space-y-5">
						<p className="text-portal-accent font-mono text-xs">
							02. Visi &amp; Misi · {VISION_MISSION.period}
						</p>
						<h2
							id="visi-misi-heading"
							className="font-display text-portal-fg text-[clamp(1.75rem,3vw,2.55rem)] leading-[1.08] font-bold tracking-[-0.03em] [text-wrap:balance]"
						>
							&ldquo;{VISION_MISSION.vision}&rdquo;
						</h2>
					</div>

					<div className="space-y-3">
						<div className="bg-portal-elevated aspect-[16/9] w-full overflow-hidden border border-white/10">
							<ResilientImage
								src={GOV_IMAGES.civicHall}
								alt="Gedung Kantor Gubernur Provinsi Sulawesi Tengah di Palu pada senja hari"
								title="Kantor Gubernur Provinsi Sulawesi Tengah"
								className="h-full w-full"
							/>
						</div>
						<p className="text-portal-muted font-mono text-xs">
							Kantor Gubernur Provinsi Sulawesi Tengah · Jl. Dr. Sam Ratulangi No. 101, Palu
						</p>
					</div>
				</div>

				<div className="divide-y divide-white/10 lg:col-span-7">
					{VISION_MISSION.missions.map((mission) => (
						<div
							key={mission.index}
							className="grid grid-cols-1 gap-4 px-6 py-8 sm:grid-cols-12 lg:px-12 lg:py-9"
						>
							<div className="text-portal-accent font-mono text-xs font-medium tabular-nums sm:col-span-2">
								Misi {mission.index}.
							</div>
							<div className="space-y-2 sm:col-span-10">
								<h3 className="font-display text-portal-fg text-xl font-bold tracking-[-0.02em]">
									{mission.title}
								</h3>
								<p className="text-portal-muted max-w-xl text-sm leading-relaxed">
									{mission.description}
								</p>
							</div>
						</div>
					))}
				</div>
			</div>
		</section>
	);
}
