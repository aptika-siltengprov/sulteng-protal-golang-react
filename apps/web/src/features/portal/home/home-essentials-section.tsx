import { DAILY_ESSENTIALS_PULSE } from '../model.civic-data';

export function HomeEssentialsSection() {
	return (
		<section
			aria-labelledby="home-essentials-heading"
			className="bg-portal-surface border-b border-white/10"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-white/10 px-6 py-4 lg:px-10">
					<h2 id="home-essentials-heading" className="text-portal-fg font-mono text-xs">
						Kondisi Harian &amp; Esensial Warga Sulteng · Diperbarui 25 Des 2026
					</h2>
					<p className="text-portal-muted font-mono text-xs">
						Cuaca Palu · Sungai Palu–Gumbasa · Harga Pangan 26 Pasar · Status Loket
					</p>
				</div>

				<div className="grid grid-cols-1 divide-y divide-white/10 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
					<div className="space-y-2 p-6 lg:p-7">
						<p className="text-portal-accent font-mono text-xs">Cuaca Hari Ini</p>
						<p className="font-display text-portal-fg text-2xl font-bold tracking-[-0.03em] tabular-nums">
							{DAILY_ESSENTIALS_PULSE.weather.tempC}°C ·{' '}
							<span className="text-portal-fg-secondary text-base font-semibold">
								{DAILY_ESSENTIALS_PULSE.weather.condition}
							</span>
						</p>
						<p className="text-portal-muted font-mono text-xs tabular-nums">
							Kelembapan {DAILY_ESSENTIALS_PULSE.weather.humidity} · Angin{' '}
							{DAILY_ESSENTIALS_PULSE.weather.windKmh}
						</p>
						<p className="text-portal-fg-muted text-xs leading-relaxed">
							{DAILY_ESSENTIALS_PULSE.weather.advisory}
						</p>
					</div>

					<div className="space-y-2 p-6 lg:p-7">
						<p className="text-portal-accent font-mono text-xs">
							Pantau Banjir · {DAILY_ESSENTIALS_PULSE.floodMonitor.status}
						</p>
						<p className="font-display text-portal-fg text-2xl font-bold tracking-[-0.03em] tabular-nums">
							{DAILY_ESSENTIALS_PULSE.floodMonitor.waterLevelCm} cm
						</p>
						<p className="text-portal-muted font-mono text-xs">
							{DAILY_ESSENTIALS_PULSE.floodMonitor.station} ·{' '}
							{DAILY_ESSENTIALS_PULSE.floodMonitor.updatedAt}
						</p>
						<p className="text-portal-fg-muted text-xs leading-relaxed">
							{DAILY_ESSENTIALS_PULSE.floodMonitor.note}
						</p>
					</div>

					<div className="space-y-2.5 p-6 lg:p-7">
						<p className="text-portal-accent font-mono text-xs">Harga Pangan Pokok (26 Pasar)</p>
						<dl className="divide-y divide-white/10 text-xs">
							{DAILY_ESSENTIALS_PULSE.staplePrices.slice(0, 3).map((item) => (
								<div
									key={item.commodity}
									className="flex items-baseline justify-between gap-2 py-1.5"
								>
									<dt className="text-portal-fg-secondary">{item.commodity}</dt>
									<dd className="text-portal-fg font-mono tabular-nums">
										{item.price} <span className="text-portal-muted">({item.trend})</span>
									</dd>
								</div>
							))}
						</dl>
					</div>

					<div className="space-y-2 p-6 lg:p-7">
						<p className="text-portal-accent font-mono text-xs">Status Loket &amp; Hari Libur</p>
						<p className="font-display text-portal-fg text-base leading-snug font-bold">
							{DAILY_ESSENTIALS_PULSE.counterStatus.statusLabel}
						</p>
						<p className="text-portal-fg-secondary font-mono text-xs tabular-nums">
							{DAILY_ESSENTIALS_PULSE.counterStatus.hoursToday}
						</p>
						<p className="text-portal-muted text-xs leading-relaxed">
							{DAILY_ESSENTIALS_PULSE.counterStatus.holidayNotice}
						</p>
					</div>
				</div>
			</div>
		</section>
	);
}
