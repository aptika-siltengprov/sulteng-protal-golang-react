import { LPSE_TENDERS } from '../model.civic-data';

export function TransparencyLpseSection() {
	return (
		<section
			id="lpse"
			aria-labelledby="lpse-heading"
			className="bg-portal-surface scroll-mt-16 border-b border-white/10"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="flex flex-col justify-between gap-4 border-b border-white/10 px-6 py-12 lg:flex-row lg:items-end lg:px-10">
					<div className="max-w-xl space-y-2">
						<p className="text-portal-accent font-mono text-xs">
							05. Pengadaan Barang &amp; Jasa · LPSE &amp; RUP 2026
						</p>
						<h2
							id="lpse-heading"
							className="font-display text-portal-fg text-2xl font-bold tracking-[-0.025em] sm:text-3xl"
						>
							Rencana pengadaan, nilai HPS, dan pemenang kontrak terbuka.
						</h2>
					</div>
					<p className="text-portal-muted font-mono text-xs tabular-nums">
						{LPSE_TENDERS.length} paket strategis tahun anggaran 2026
					</p>
				</div>

				<div className="divide-y divide-white/10">
					{LPSE_TENDERS.map((tender) => (
						<div
							key={tender.id}
							className="hover:bg-portal-elevated grid grid-cols-1 gap-4 px-6 py-6 transition-colors lg:grid-cols-12 lg:items-center lg:px-10"
						>
							<div className="space-y-1 lg:col-span-2">
								<p className="text-portal-accent font-mono text-xs tabular-nums">{tender.code}</p>
								<p className="text-portal-muted text-xs">{tender.method}</p>
							</div>

							<div className="space-y-1 lg:col-span-4">
								<h3 className="font-display text-portal-fg text-base leading-snug font-bold">
									{tender.packageName}
								</h3>
								<p className="text-portal-muted text-xs">{tender.agency}</p>
							</div>

							<div className="space-y-1 text-xs lg:col-span-3">
								<p className="text-portal-muted">Pemenang / Tahapan</p>
								<p className="text-portal-fg-secondary font-medium">{tender.winner}</p>
							</div>

							<div className="flex flex-wrap items-baseline justify-between gap-2 lg:col-span-3 lg:flex-col lg:items-end">
								<p className="text-portal-fg font-mono text-xs tabular-nums">
									Kontrak: {tender.contractValue}{' '}
									<span className="text-portal-muted">(HPS {tender.hpsBillion})</span>
								</p>
								<p className="text-portal-fg-secondary font-mono text-xs">{tender.status}</p>
							</div>
						</div>
					))}
				</div>
			</div>
		</section>
	);
}
