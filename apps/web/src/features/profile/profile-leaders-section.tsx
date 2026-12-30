import { PROFILE_LEADERS, REGIONAL_STATS } from './model.mock';
import type { LeaderProfile } from './model';
import { ResilientImage } from '@/components/portal';
import { Reveal } from '@/components/portal';

function LeaderProfileCard({ leader, delayMs }: { leader: LeaderProfile; delayMs: number }) {
	return (
		<Reveal delayMs={delayMs} className="flex flex-col justify-between gap-8 p-6 lg:p-10">
			<div className="grid grid-cols-1 gap-6 sm:grid-cols-12 sm:items-start">
				<div className="bg-portal-elevated aspect-[3/4] w-full overflow-hidden border border-white/10 sm:col-span-5">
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
						<p className="text-portal-accent font-mono text-xs">{leader.role}</p>
						<h3 className="font-display text-portal-fg text-2xl leading-snug font-bold tracking-[-0.025em]">
							{leader.name}
						</h3>
						<p className="text-portal-muted font-mono text-xs">{leader.term}</p>
					</div>

					<dl className="divide-y divide-white/10 border-y border-white/10 text-xs">
						<div className="py-3">
							<dt className="text-portal-muted">Pendidikan Terakhir</dt>
							<dd className="text-portal-fg-secondary mt-1 font-medium">{leader.education}</dd>
						</div>
						<div className="py-3">
							<dt className="text-portal-muted">Rekam Jejak Pengabdian</dt>
							<dd className="text-portal-fg-secondary mt-1 leading-relaxed">
								{leader.previousRole}
							</dd>
						</div>
					</dl>
				</div>
			</div>

			<blockquote className="border-t border-white/10 pt-6">
				<p className="text-portal-muted font-mono text-xs">Sambutan Resmi</p>
				<p className="text-portal-fg-secondary mt-3 text-[15px] leading-relaxed">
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
								<dt className="text-portal-muted font-mono text-xs">{stat.label}</dt>
								<dd className="font-display text-portal-fg text-3xl font-bold tracking-[-0.03em] tabular-nums">
									{stat.value}
								</dd>
								<p className="text-portal-muted text-xs leading-relaxed">{stat.detail}</p>
							</div>
						))}
					</dl>
				</div>
			</section>

			<section aria-labelledby="pimpinan-heading" className="bg-portal-bg border-b border-white/10">
				<div className="mx-auto max-w-[1440px]">
					<div className="flex flex-col justify-between gap-4 border-b border-white/10 px-6 py-12 lg:flex-row lg:items-end lg:px-10 lg:py-16">
						<div className="max-w-xl space-y-3">
							<p className="text-portal-muted font-mono text-xs">
								01. Pimpinan Daerah &amp; Sambutan Resmi
							</p>
							<h2
								id="pimpinan-heading"
								className="font-display text-portal-fg text-[clamp(1.85rem,3.2vw,2.8rem)] leading-[1.04] font-bold tracking-[-0.03em] [text-wrap:balance]"
							>
								Kepala daerah &amp; komitmen pelayanan publik.
							</h2>
						</div>
						<p className="text-portal-muted font-mono text-xs">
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
