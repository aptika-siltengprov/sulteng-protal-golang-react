import { RiArrowRightUpLine } from '@remixicon/react';
import { AUDITED_FINANCIAL_REPORTS } from '../model.civic-data';

interface TransparencyLkpdSectionProps {
	onOpenPpid: () => void;
}

export function TransparencyLkpdSection({ onOpenPpid }: TransparencyLkpdSectionProps) {
	return (
		<section aria-labelledby="lkpd-heading" className="bg-portal-surface border-b border-white/10">
			<div className="mx-auto max-w-[1440px]">
				<div className="flex flex-col justify-between gap-4 border-b border-white/10 px-6 py-10 lg:flex-row lg:items-end lg:px-10">
					<div className="space-y-2">
						<p className="text-portal-accent font-mono text-xs">
							03. Laporan Keuangan Audited · LKPD, LRA, LAK &amp; Neraca
						</p>
						<h2
							id="lkpd-heading"
							className="font-display text-portal-fg text-2xl font-bold tracking-[-0.025em] sm:text-3xl"
						>
							Pertanggungjawaban keuangan daerah dalam format HTML terbuka.
						</h2>
					</div>
					<button
						type="button"
						onClick={onOpenPpid}
						className="text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-4 text-xs font-semibold whitespace-nowrap transition-colors"
					>
						<span>Arsip Lengkap di PPID</span>
						<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
					</button>
				</div>

				<div className="grid grid-cols-1 divide-y divide-white/10 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
					{AUDITED_FINANCIAL_REPORTS.map((report) => (
						<div key={report.id} className="flex flex-col justify-between gap-6 p-6 lg:p-10">
							<div className="space-y-3">
								<p className="text-portal-muted font-mono text-xs">
									<span className="text-portal-accent">{report.code}</span> · {report.period}
								</p>
								<h3 className="font-display text-portal-fg text-xl leading-snug font-bold">
									{report.title}
								</h3>
								<p className="text-portal-muted text-xs leading-relaxed">{report.summary}</p>
								<p className="text-portal-fg-secondary font-mono text-xs">
									{report.auditorOpinion}
								</p>
							</div>

							<dl className="grid grid-cols-1 gap-4 border-t border-white/10 pt-5 sm:grid-cols-3">
								{report.highlights.map((item) => (
									<div key={item.label}>
										<dt className="text-portal-muted text-[11px]">{item.label}</dt>
										<dd className="font-display text-portal-fg mt-1 text-lg font-bold tabular-nums">
											{item.value}
										</dd>
									</div>
								))}
							</dl>
						</div>
					))}
				</div>
			</div>
		</section>
	);
}
