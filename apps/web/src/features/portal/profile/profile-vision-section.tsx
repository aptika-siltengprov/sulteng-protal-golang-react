import { GOV_IMAGES, VISION_MISSION } from '../model.data';
import { ResilientImage } from '../resilient-image';

export function ProfileVisionSection() {
	return (
		<section aria-labelledby="visi-misi-heading" className="border-b border-white/10">
			<div className="mx-auto grid max-w-[1440px] grid-cols-1 lg:grid-cols-12">
				<div className="flex flex-col justify-between gap-8 border-b border-white/10 bg-[#0F0F12] px-6 py-14 lg:col-span-5 lg:border-r lg:border-b-0 lg:px-10 lg:py-16">
					<div className="space-y-5">
						<p className="font-mono text-xs text-[#FF4D24]">
							02. Visi &amp; Misi · {VISION_MISSION.period}
						</p>
						<h2
							id="visi-misi-heading"
							className="font-display text-[clamp(1.75rem,3vw,2.55rem)] leading-[1.08] font-bold tracking-[-0.03em] [text-wrap:balance] text-[#F4F4F0]"
						>
							&ldquo;{VISION_MISSION.vision}&rdquo;
						</h2>
					</div>

					<div className="space-y-3">
						<div className="aspect-[16/9] w-full overflow-hidden border border-white/10 bg-[#131316]">
							<ResilientImage
								src={GOV_IMAGES.civicHall}
								alt="Gedung Kantor Gubernur Provinsi Sulawesi Tengah di Palu pada senja hari"
								title="Kantor Gubernur Provinsi Sulawesi Tengah"
								className="h-full w-full"
							/>
						</div>
						<p className="font-mono text-xs text-[#8E8E95]">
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
							<div className="font-mono text-xs font-medium text-[#FF4D24] tabular-nums sm:col-span-2">
								Misi {mission.index}.
							</div>
							<div className="space-y-2 sm:col-span-10">
								<h3 className="font-display text-xl font-bold tracking-[-0.02em] text-[#F4F4F0]">
									{mission.title}
								</h3>
								<p className="max-w-xl text-sm leading-relaxed text-[#8E8E95]">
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
