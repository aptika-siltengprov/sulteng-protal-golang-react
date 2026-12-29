import { RiArrowRightUpLine } from '@remixicon/react';
import { AUDITED_FINANCIAL_REPORTS } from '../model.civic-data';

interface TransparencyLkpdSectionProps {
	onOpenPpid: () => void;
}

export function TransparencyLkpdSection({ onOpenPpid }: TransparencyLkpdSectionProps) {
	return (
		<section aria-labelledby="lkpd-heading" className="border-b border-white/10 bg-[#0E0E11]">
			<div className="mx-auto max-w-[1440px]">
				<div className="flex flex-col justify-between gap-4 border-b border-white/10 px-6 py-10 lg:flex-row lg:items-end lg:px-10">
					<div className="space-y-2">
						<p className="font-mono text-xs text-[#FF4D24]">
							03. Laporan Keuangan Audited · LKPD, LRA, LAK &amp; Neraca
						</p>
						<h2
							id="lkpd-heading"
							className="font-display text-2xl font-bold tracking-[-0.025em] text-[#F4F4F0] sm:text-3xl"
						>
							Pertanggungjawaban keuangan daerah dalam format HTML terbuka.
						</h2>
					</div>
					<button
						type="button"
						onClick={onOpenPpid}
						className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-4 text-xs font-semibold whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
					>
						<span>Arsip Lengkap di PPID</span>
						<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
					</button>
				</div>

				<div className="grid grid-cols-1 divide-y divide-white/10 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
					{AUDITED_FINANCIAL_REPORTS.map((report) => (
						<div key={report.id} className="flex flex-col justify-between gap-6 p-6 lg:p-10">
							<div className="space-y-3">
								<p className="font-mono text-xs text-[#8E8E95]">
									<span className="text-[#FF4D24]">{report.code}</span> · {report.period}
								</p>
								<h3 className="font-display text-xl leading-snug font-bold text-[#F4F4F0]">
									{report.title}
								</h3>
								<p className="text-xs leading-relaxed text-[#8E8E95]">{report.summary}</p>
								<p className="font-mono text-xs text-[#D4D4D8]">{report.auditorOpinion}</p>
							</div>

							<dl className="grid grid-cols-1 gap-4 border-t border-white/10 pt-5 sm:grid-cols-3">
								{report.highlights.map((item) => (
									<div key={item.label}>
										<dt className="text-[11px] text-[#8E8E95]">{item.label}</dt>
										<dd className="font-display mt-1 text-lg font-bold text-[#F4F4F0] tabular-nums">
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
