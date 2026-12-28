import {
	RiAlertLine,
	RiArrowDownSLine,
	RiArrowUpSLine,
	RiLockLine,
	RiPhoneLine,
	RiShieldCheckLine
} from '@remixicon/react';
import { useState } from 'react';
import { ACTIVE_EMERGENCY_ALERT } from './model.civic-data';
import type { PortalTextScale } from './portal-context';

interface PortalTrustAlertBarProps {
	showEmergencyBanner?: boolean;
	textScale: PortalTextScale;
	onChangeTextScale: (scale: PortalTextScale) => void;
	onOpenComplaint: () => void;
}

export function PortalTrustAlertBar({
	showEmergencyBanner = false,
	textScale,
	onChangeTextScale,
	onOpenComplaint
}: PortalTrustAlertBarProps) {
	const [alertExpanded, setAlertExpanded] = useState(false);

	return (
		<div className="border-b border-white/10 bg-[#0E0E11]">
			<div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-2 border-b border-white/10 px-6 py-2 text-xs sm:flex-row sm:flex-wrap sm:items-center sm:gap-4 sm:py-2.5 lg:px-10">
				<div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-mono text-[11px] text-[#A1A1AA]">
					<span className="inline-flex items-center gap-1.5 text-[#F4F4F0]">
						<RiLockLine className="h-3 w-3 shrink-0 text-[#FF4D24]" aria-hidden="true" />
						<span>Situs Resmi Pemprov Sulteng</span>
					</span>
					<span aria-hidden="true">·</span>
					<span>sultengprov.go.id</span>
					<span aria-hidden="true" className="hidden md:inline">
						·
					</span>
					<span className="hidden md:inline">
						Tanpa Wajib Login · Dilindungi UU PDP No. 27/2022
					</span>
				</div>

				<div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end sm:gap-4">
					<div
						role="group"
						aria-label="Pengaturan ukuran huruf aksesibilitas"
						className="inline-flex items-center gap-0.5 border border-white/15 bg-[#0B0B0C] p-0.5"
					>
						<button
							type="button"
							aria-pressed={textScale === 'normal'}
							onClick={() => onChangeTextScale('normal')}
							className={`h-7 shrink-0 cursor-pointer px-2 font-mono text-[11px] whitespace-nowrap transition-colors ${
								textScale === 'normal'
									? 'bg-[#F4F4F0] font-semibold text-[#0B0B0C]'
									: 'text-[#8E8E95] hover:text-[#F4F4F0]'
							}`}
						>
							Teks Normal
						</button>
						<button
							type="button"
							aria-pressed={textScale === 'large'}
							onClick={() => onChangeTextScale('large')}
							className={`h-7 shrink-0 cursor-pointer px-2 font-mono text-[11px] whitespace-nowrap transition-colors ${
								textScale === 'large'
									? 'bg-[#F4F4F0] font-semibold text-[#0B0B0C]'
									: 'text-[#8E8E95] hover:text-[#F4F4F0]'
							}`}
						>
							Teks Besar (A+)
						</button>
					</div>

					<a
						href="tel:112"
						aria-label="Darurat 112 dan Medis 119"
						className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] font-medium whitespace-nowrap text-[#F4F4F0] transition-colors hover:text-[#FF4D24]"
					>
						<RiPhoneLine className="h-3 w-3 text-[#FF4D24]" aria-hidden="true" />
						<span className="sm:hidden">112 · 119</span>
						<span className="hidden sm:inline">Darurat 112 · Medis 119</span>
					</a>
				</div>
			</div>

			{showEmergencyBanner && (
				<div
					role="region"
					aria-label="Peringatan Dini Informasi Serta-Merta"
					className="bg-[#141010]"
				>
					<div className="mx-auto max-w-[1440px] px-6 py-3.5 lg:px-10">
						<div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
							<div className="flex items-start gap-3">
								<RiAlertLine
									className="mt-0.5 h-4 w-4 shrink-0 text-[#FF4D24]"
									aria-hidden="true"
								/>
								<div className="space-y-0.5">
									<p className="font-mono text-[11px] text-[#FF623D]">
										{ACTIVE_EMERGENCY_ALERT.level} · {ACTIVE_EMERGENCY_ALERT.category} ·{' '}
										{ACTIVE_EMERGENCY_ALERT.updatedAt}
									</p>
									<p className="text-sm font-semibold text-[#F4F4F0]">
										{ACTIVE_EMERGENCY_ALERT.title}
									</p>
								</div>
							</div>

							<div className="flex shrink-0 flex-wrap items-center gap-2.5 pl-7 lg:pl-0">
								<button
									type="button"
									aria-expanded={alertExpanded}
									aria-controls="emergency-alert-details"
									onClick={() => setAlertExpanded((prev) => !prev)}
									className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-[#FF4D24]/45 bg-[#0B0B0C] px-3.5 text-xs font-semibold whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
								>
									<span>{alertExpanded ? 'Tutup Panduan Evakuasi' : 'Panduan Evakuasi & 112'}</span>
									{alertExpanded ? (
										<RiArrowUpSLine className="h-3.5 w-3.5" aria-hidden="true" />
									) : (
										<RiArrowDownSLine className="h-3.5 w-3.5" aria-hidden="true" />
									)}
								</button>
								<button
									type="button"
									onClick={onOpenComplaint}
									className="inline-flex h-9 shrink-0 cursor-pointer items-center border border-white/15 px-3 text-xs font-medium whitespace-nowrap text-[#D4D4D8] transition-colors hover:border-white/40 hover:text-[#F4F4F0]"
								>
									Lapor Kejadian
								</button>
							</div>
						</div>

						{alertExpanded && (
							<div
								id="emergency-alert-details"
								className="mt-4 grid grid-cols-1 gap-6 border-t border-white/10 pt-4 text-xs lg:grid-cols-12"
							>
								<div className="space-y-3 lg:col-span-5">
									<p className="leading-relaxed text-[#D4D4D8]">{ACTIVE_EMERGENCY_ALERT.summary}</p>
									<p className="font-mono text-[11px] text-[#8E8E95]">
										Wilayah terdampak: {ACTIVE_EMERGENCY_ALERT.affectedAreas}
									</p>
									<p className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#8E8E95]">
										<RiShieldCheckLine className="h-3.5 w-3.5 text-[#FF4D24]" aria-hidden="true" />
										<span>{ACTIVE_EMERGENCY_ALERT.legalBasis}</span>
									</p>
								</div>

								<div className="space-y-2 lg:col-span-4">
									<p className="font-mono text-[11px] text-[#FF4D24]">
										Langkah Keselamatan &amp; Titik Evakuasi
									</p>
									<ul className="space-y-1.5 text-[#D4D4D8]">
										{ACTIVE_EMERGENCY_ALERT.actionSteps.map((step, idx) => (
											<li key={step} className="flex items-baseline gap-2">
												<span className="font-mono text-[11px] text-[#FF4D24] tabular-nums">
													0{idx + 1}.
												</span>
												<span>{step}</span>
											</li>
										))}
									</ul>
									<div className="border-t border-white/10 pt-2">
										<p className="mb-1 font-mono text-[11px] text-[#8E8E95]">
											Posko Evakuasi Terdekat:
										</p>
										<ul className="space-y-1 text-[#A1A1AA]">
											{ACTIVE_EMERGENCY_ALERT.evacuationPoints.map((point) => (
												<li key={point}>— {point}</li>
											))}
										</ul>
									</div>
								</div>

								<div className="space-y-2 lg:col-span-3">
									<p className="font-mono text-[11px] text-[#FF4D24]">Hotline Darurat 24 Jam</p>
									<dl className="divide-y divide-white/10 border-y border-white/10">
										{ACTIVE_EMERGENCY_ALERT.hotlines.map((hotline) => (
											<div key={hotline.label} className="py-2">
												<dt className="text-[#8E8E95]">{hotline.label}</dt>
												<dd className="font-mono text-sm font-semibold text-[#F4F4F0] tabular-nums">
													{hotline.number}
												</dd>
												<p className="text-[11px] text-[#8E8E95]">{hotline.note}</p>
											</div>
										))}
									</dl>
								</div>
							</div>
						)}
					</div>
				</div>
			)}
		</div>
	);
}
