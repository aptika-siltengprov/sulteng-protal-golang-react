import { DAILY_ESSENTIALS_PULSE } from '../model.civic-data';

export function HomeEssentialsSection() {
	return (
		<section
			aria-labelledby="home-essentials-heading"
			className="border-b border-white/10 bg-[#0E0E11]"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-white/10 px-6 py-4 lg:px-10">
					<h2 id="home-essentials-heading" className="font-mono text-xs text-[#F4F4F0]">
						Kondisi Harian &amp; Esensial Warga Sulteng · Diperbarui 25 Des 2026
					</h2>
					<p className="font-mono text-xs text-[#8E8E95]">
						Cuaca Palu · Sungai Palu–Gumbasa · Harga Pangan 26 Pasar · Status Loket
					</p>
				</div>

				<div className="grid grid-cols-1 divide-y divide-white/10 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
					<div className="space-y-2 p-6 lg:p-7">
						<p className="font-mono text-xs text-[#FF4D24]">Cuaca Hari Ini</p>
						<p className="font-display text-2xl font-bold tracking-[-0.03em] text-[#F4F4F0] tabular-nums">
							{DAILY_ESSENTIALS_PULSE.weather.tempC}°C ·{' '}
							<span className="text-base font-semibold text-[#D4D4D8]">
								{DAILY_ESSENTIALS_PULSE.weather.condition}
							</span>
						</p>
						<p className="font-mono text-xs text-[#8E8E95] tabular-nums">
							Kelembapan {DAILY_ESSENTIALS_PULSE.weather.humidity} · Angin{' '}
							{DAILY_ESSENTIALS_PULSE.weather.windKmh}
						</p>
						<p className="text-xs leading-relaxed text-[#A1A1AA]">
							{DAILY_ESSENTIALS_PULSE.weather.advisory}
						</p>
					</div>

					<div className="space-y-2 p-6 lg:p-7">
						<p className="font-mono text-xs text-[#FF4D24]">
							Pantau Banjir · {DAILY_ESSENTIALS_PULSE.floodMonitor.status}
						</p>
						<p className="font-display text-2xl font-bold tracking-[-0.03em] text-[#F4F4F0] tabular-nums">
							{DAILY_ESSENTIALS_PULSE.floodMonitor.waterLevelCm} cm
						</p>
						<p className="font-mono text-xs text-[#8E8E95]">
							{DAILY_ESSENTIALS_PULSE.floodMonitor.station} ·{' '}
							{DAILY_ESSENTIALS_PULSE.floodMonitor.updatedAt}
						</p>
						<p className="text-xs leading-relaxed text-[#A1A1AA]">
							{DAILY_ESSENTIALS_PULSE.floodMonitor.note}
						</p>
					</div>

					<div className="space-y-2.5 p-6 lg:p-7">
						<p className="font-mono text-xs text-[#FF4D24]">Harga Pangan Pokok (26 Pasar)</p>
						<dl className="divide-y divide-white/10 text-xs">
							{DAILY_ESSENTIALS_PULSE.staplePrices.slice(0, 3).map((item) => (
								<div
									key={item.commodity}
									className="flex items-baseline justify-between gap-2 py-1.5"
								>
									<dt className="text-[#D4D4D8]">{item.commodity}</dt>
									<dd className="font-mono text-[#F4F4F0] tabular-nums">
										{item.price} <span className="text-[#8E8E95]">({item.trend})</span>
									</dd>
								</div>
							))}
						</dl>
					</div>

					<div className="space-y-2 p-6 lg:p-7">
						<p className="font-mono text-xs text-[#FF4D24]">Status Loket &amp; Hari Libur</p>
						<p className="font-display text-base leading-snug font-bold text-[#F4F4F0]">
							{DAILY_ESSENTIALS_PULSE.counterStatus.statusLabel}
						</p>
						<p className="font-mono text-xs text-[#D4D4D8] tabular-nums">
							{DAILY_ESSENTIALS_PULSE.counterStatus.hoursToday}
						</p>
						<p className="text-xs leading-relaxed text-[#8E8E95]">
							{DAILY_ESSENTIALS_PULSE.counterStatus.holidayNotice}
						</p>
					</div>
				</div>
			</div>
		</section>
	);
}
