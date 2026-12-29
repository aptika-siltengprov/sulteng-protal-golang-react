import {
	ACCESSIBILITY_COMMITMENT,
	OFFLINE_SERVICE_COUNTERS,
	UU_PDP_RIGHTS
} from '../model.civic-data';
import { HISTORY_MILESTONES } from '../model.data';

export function ProfileHistorySection() {
	return (
		<section aria-labelledby="sejarah-heading" className="bg-[#0B0B0C]">
			<div className="mx-auto max-w-[1440px]">
				<div className="border-b border-white/10 px-6 py-12 lg:px-10 lg:py-14">
					<p className="font-mono text-xs text-[#8E8E95]">
						04. Sejarah &amp; Tonggak Transformasi Pemerintahan
					</p>
					<h2
						id="sejarah-heading"
						className="font-display mt-3 text-2xl font-bold tracking-[-0.025em] text-[#F4F4F0] sm:text-3xl"
					>
						Jejak kelembagaan menuju pemerintahan digital.
					</h2>
				</div>

				<div className="grid grid-cols-1 divide-y divide-white/10 md:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
					{HISTORY_MILESTONES.map((item) => (
						<div key={item.year} className="space-y-3 px-6 py-8 lg:px-8 lg:py-10">
							<p className="font-display text-3xl font-bold tracking-[-0.03em] text-[#FF4D24] tabular-nums">
								{item.year}
							</p>
							<h3 className="font-display text-base leading-snug font-bold text-[#F4F4F0]">
								{item.title}
							</h3>
							<p className="text-xs leading-relaxed text-[#8E8E95]">{item.summary}</p>
						</div>
					))}
				</div>
			</div>
		</section>
	);
}

export function ProfileOfflineCountersSection() {
	return (
		<section
			id="loket-luring"
			aria-labelledby="loket-heading"
			className="border-t border-white/10 bg-[#0E0E11]"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="flex flex-col justify-between gap-4 border-b border-white/10 px-6 py-12 lg:flex-row lg:items-end lg:px-10">
					<div className="max-w-2xl space-y-2">
						<p className="font-mono text-xs text-[#FF4D24]">
							05. Akses Tatap Muka, Telepon &amp; Pendampingan Digital
						</p>
						<h2
							id="loket-heading"
							className="font-display text-2xl font-bold tracking-[-0.025em] text-[#F4F4F0] sm:text-3xl"
						>
							Loket luring bagi warga tanpa internet atau butuh pendampingan.
						</h2>
					</div>
					<p className="font-mono text-xs text-[#8E8E95]">
						Darurat 112 · Medis 119 · Telepon Kantor (0451) 421111
					</p>
				</div>

				<div className="grid grid-cols-1 divide-y divide-white/10 lg:grid-cols-3 lg:divide-x lg:divide-y-0">
					{OFFLINE_SERVICE_COUNTERS.map((counter) => (
						<div key={counter.id} className="flex flex-col justify-between gap-5 p-6 lg:p-8">
							<div className="space-y-2.5">
								<p className="font-mono text-xs text-[#FF4D24]">{counter.region}</p>
								<h3 className="font-display text-lg leading-snug font-bold text-[#F4F4F0]">
									{counter.name}
								</h3>
								<p className="text-xs leading-relaxed text-[#D4D4D8]">{counter.address}</p>
								<p className="font-mono text-xs text-[#8E8E95] tabular-nums">
									{counter.hours} · {counter.phone}
								</p>
							</div>
							<div className="space-y-2 border-t border-white/10 pt-4 text-xs">
								<p className="text-[#A1A1AA]">{counter.assistedDigital}</p>
								<p className="font-mono text-[11px] text-[#8E8E95]">Layanan: {counter.services}</p>
							</div>
						</div>
					))}
				</div>
			</div>
		</section>
	);
}

export function ProfilePrivacySection() {
	return (
		<section
			id="privasi-aksesibilitas"
			aria-labelledby="privasi-heading"
			className="border-t border-white/10 bg-[#0B0B0C]"
		>
			<div className="mx-auto grid max-w-[1440px] grid-cols-1 lg:grid-cols-12">
				<div className="space-y-6 border-b border-white/10 p-6 lg:col-span-7 lg:border-r lg:border-b-0 lg:p-10">
					<div className="space-y-2">
						<p className="font-mono text-xs text-[#FF4D24]">
							06. Kebijakan Privasi &amp; Hak Data Pribadi (UU PDP No. 27 Tahun 2022)
						</p>
						<h2
							id="privasi-heading"
							className="font-display text-2xl font-bold tracking-[-0.025em] text-[#F4F4F0]"
						>
							Bagaimana kami melindungi data pribadi warga.
						</h2>
					</div>

					<div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
						{UU_PDP_RIGHTS.map((right) => (
							<div
								key={right.index}
								className="space-y-1.5 border border-white/10 bg-[#111114] p-4"
							>
								<p className="font-mono text-xs text-[#FF4D24] tabular-nums">{right.index}.</p>
								<h3 className="font-display text-sm font-bold text-[#F4F4F0]">{right.title}</h3>
								<p className="text-xs leading-relaxed text-[#8E8E95]">{right.detail}</p>
							</div>
						))}
					</div>
				</div>

				<div className="flex flex-col justify-between gap-6 bg-[#0F0F12] p-6 lg:col-span-5 lg:p-10">
					<div className="space-y-4">
						<p className="font-mono text-xs text-[#FF4D24]">Pernyataan Aksesibilitas Digital</p>
						<h3 className="font-display text-xl font-bold text-[#F4F4F0]">
							{ACCESSIBILITY_COMMITMENT.standard}
						</h3>
						<ul className="space-y-3 border-y border-white/10 py-4 text-xs text-[#D4D4D8]">
							{ACCESSIBILITY_COMMITMENT.features.map((feat, idx) => (
								<li key={feat} className="flex items-baseline gap-2.5">
									<span className="font-mono text-[#FF4D24] tabular-nums">0{idx + 1}.</span>
									<span className="leading-relaxed">{feat}</span>
								</li>
							))}
						</ul>
						<p className="text-xs leading-relaxed text-[#8E8E95]">
							{ACCESSIBILITY_COMMITMENT.alternativeFormatContact}
						</p>
					</div>
				</div>
			</div>
		</section>
	);
}
