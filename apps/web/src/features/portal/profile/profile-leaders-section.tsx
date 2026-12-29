import { PROFILE_LEADERS, REGIONAL_STATS } from '../model.data';
import type { LeaderProfile } from '../model.types';
import { ResilientImage } from '../resilient-image';
import { Reveal } from '../reveal';

function LeaderProfileCard({ leader, delayMs }: { leader: LeaderProfile; delayMs: number }) {
	return (
		<Reveal delayMs={delayMs} className="flex flex-col justify-between gap-8 p-6 lg:p-10">
			<div className="grid grid-cols-1 gap-6 sm:grid-cols-12 sm:items-start">
				<div className="aspect-[3/4] w-full overflow-hidden border border-white/10 bg-[#131316] sm:col-span-5">
					<ResilientImage
						src={leader.portrait}
						alt={leader.portraitAlt}
						title={leader.name}
						className="h-full w-full"
						imgClassName="object-top"
					/>
				</div>

				<div className="flex flex-col justify-between gap-5 sm:col-span-7">
					<div className="space-y-2">
						<p className="font-mono text-xs text-[#FF4D24]">{leader.role}</p>
						<h3 className="font-display text-2xl leading-snug font-bold tracking-[-0.025em] text-[#F4F4F0]">
							{leader.name}
						</h3>
						<p className="font-mono text-xs text-[#8E8E95]">{leader.term}</p>
					</div>

					<dl className="divide-y divide-white/10 border-y border-white/10 text-xs">
						<div className="py-3">
							<dt className="text-[#8E8E95]">Pendidikan Terakhir</dt>
							<dd className="mt-1 font-medium text-[#D4D4D8]">{leader.education}</dd>
						</div>
						<div className="py-3">
							<dt className="text-[#8E8E95]">Rekam Jejak Pengabdian</dt>
							<dd className="mt-1 leading-relaxed text-[#D4D4D8]">{leader.previousRole}</dd>
						</div>
					</dl>
				</div>
			</div>

			<blockquote className="border-t border-white/10 pt-6">
				<p className="font-mono text-xs text-[#8E8E95]">Sambutan Resmi</p>
				<p className="mt-3 text-[15px] leading-relaxed text-[#D4D4D8]">
					&ldquo;{leader.statement}&rdquo;
				</p>
			</blockquote>
		</Reveal>
	);
}

export function ProfileLeadersSection() {
	return (
		<>
			<section
				aria-label="Ringkasan wilayah dan capaian daerah"
				className="border-b border-white/10"
			>
				<div className="mx-auto max-w-[1440px]">
					<dl className="grid grid-cols-1 divide-y divide-white/10 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
						{REGIONAL_STATS.map((stat) => (
							<div key={stat.label} className="space-y-2 px-6 py-8 lg:px-10">
								<dt className="font-mono text-xs text-[#8E8E95]">{stat.label}</dt>
								<dd className="font-display text-3xl font-bold tracking-[-0.03em] text-[#F4F4F0] tabular-nums">
									{stat.value}
								</dd>
								<p className="text-xs leading-relaxed text-[#8E8E95]">{stat.detail}</p>
							</div>
						))}
					</dl>
				</div>
			</section>

			<section aria-labelledby="pimpinan-heading" className="border-b border-white/10 bg-[#0B0B0C]">
				<div className="mx-auto max-w-[1440px]">
					<div className="flex flex-col justify-between gap-4 border-b border-white/10 px-6 py-12 lg:flex-row lg:items-end lg:px-10 lg:py-16">
						<div className="max-w-xl space-y-3">
							<p className="font-mono text-xs text-[#8E8E95]">
								01. Pimpinan Daerah &amp; Sambutan Resmi
							</p>
							<h2
								id="pimpinan-heading"
								className="font-display text-[clamp(1.85rem,3.2vw,2.8rem)] leading-[1.04] font-bold tracking-[-0.03em] [text-wrap:balance] text-[#F4F4F0]"
							>
								Kepala daerah &amp; komitmen pelayanan publik.
							</h2>
						</div>
						<p className="font-mono text-xs text-[#8E8E95]">
							Periode Pemerintahan 2025 – 2030 · Provinsi Sulawesi Tengah
						</p>
					</div>

					<div className="grid grid-cols-1 divide-y divide-white/10 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
						{PROFILE_LEADERS.map((leader, idx) => (
							<LeaderProfileCard key={leader.id} leader={leader} delayMs={idx * 70} />
						))}
					</div>
				</div>
			</section>
		</>
	);
}
