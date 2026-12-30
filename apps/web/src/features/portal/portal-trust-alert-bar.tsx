import {
	RiAlertLine,
	RiArrowDownSLine,
	RiArrowUpSLine,
	RiLockLine,
	RiShieldCheckLine
} from '@remixicon/react';
import { useState } from 'react';
import {
	DEFAULT_SITE_SETTINGS,
	HotlineIconView,
	buildTelHref,
	getTopBarHotlines,
	type SiteSettings
} from '@/features/site-settings';
import { ACTIVE_EMERGENCY_ALERT } from './model.mock';
import type { PortalTextScale } from './model';

function TopBarHotlineItem({
	hotline,
	showSeparator
}: {
	hotline: SiteSettings['hotlines'][number];
	showSeparator: boolean;
}) {
	return (
		<span className="inline-flex items-center gap-1.5">
			{showSeparator ? (
				<span aria-hidden="true" className="text-portal-muted">
					·
				</span>
			) : null}
			<a
				href={buildTelHref(hotline.number)}
				aria-label={`${hotline.label} ${hotline.number}`}
				className="text-portal-fg hover:text-portal-accent inline-flex items-center gap-1 transition-colors"
			>
				<HotlineIconView icon={hotline.icon} className="text-portal-accent h-3 w-3 shrink-0" />
				<span className="sm:hidden">{hotline.number}</span>
				<span className="hidden sm:inline">
					{hotline.shortLabel} {hotline.number}
				</span>
			</a>
		</span>
	);
}

interface PortalTrustAlertBarProps {
	showEmergencyBanner?: boolean;
	siteSettings?: SiteSettings;
	textScale: PortalTextScale;
	onChangeTextScale: (scale: PortalTextScale) => void;
	onOpenComplaint: () => void;
}

export function PortalTrustAlertBar({
	showEmergencyBanner = false,
	siteSettings = DEFAULT_SITE_SETTINGS,
	textScale,
	onChangeTextScale,
	onOpenComplaint
}: PortalTrustAlertBarProps) {
	const [alertExpanded, setAlertExpanded] = useState(false);
	const topBarHotlines = getTopBarHotlines(siteSettings);

	return (
		<div className="bg-portal-surface border-b border-white/10">
			<div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-2 border-b border-white/10 px-6 py-2 text-xs sm:flex-row sm:flex-wrap sm:items-center sm:gap-4 sm:py-2.5 lg:px-10">
				<div className="text-portal-fg-muted flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-mono text-[11px]">
					<span className="text-portal-fg inline-flex items-center gap-1.5">
						<RiLockLine className="text-portal-accent h-3 w-3 shrink-0" aria-hidden="true" />
						<span>Situs Resmi {siteSettings.portalName}</span>
					</span>
					<span aria-hidden="true">·</span>
					<span>{siteSettings.portalDomain}</span>
					<span aria-hidden="true" className="hidden md:inline">
						·
					</span>
					<span className="hidden md:inline">{siteSettings.trustNote}</span>
				</div>

				<div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end sm:gap-4">
					<div
						role="group"
						aria-label="Pengaturan ukuran huruf aksesibilitas"
						className="bg-portal-bg inline-flex items-center gap-0.5 border border-white/15 p-0.5"
					>
						<button
							type="button"
							aria-pressed={textScale === 'normal'}
							onClick={() => onChangeTextScale('normal')}
							className={`h-7 shrink-0 cursor-pointer px-2 font-mono text-[11px] whitespace-nowrap transition-colors ${
								textScale === 'normal'
									? 'bg-portal-fg text-portal-bg font-semibold'
									: 'text-portal-muted hover:text-portal-fg'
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
									? 'bg-portal-fg text-portal-bg font-semibold'
									: 'text-portal-muted hover:text-portal-fg'
							}`}
						>
							Teks Besar (A+)
						</button>
					</div>

					{topBarHotlines.length > 0 ? (
						<div className="inline-flex shrink-0 items-center gap-1.5 font-mono text-[11px] font-medium whitespace-nowrap">
							{topBarHotlines.map((hotline, index) => (
								<TopBarHotlineItem key={hotline.id} hotline={hotline} showSeparator={index > 0} />
							))}
						</div>
					) : null}
				</div>
			</div>

			{showEmergencyBanner && (
				<div
					role="region"
					aria-label="Peringatan Dini Informasi Serta-Merta"
					className="bg-portal-surface-warm"
				>
					<div className="mx-auto max-w-[1440px] px-6 py-3.5 lg:px-10">
						<div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
							<div className="flex items-start gap-3">
								<RiAlertLine
									className="text-portal-accent mt-0.5 h-4 w-4 shrink-0"
									aria-hidden="true"
								/>
								<div className="space-y-0.5">
									<p className="text-portal-accent-hover font-mono text-[11px]">
										{ACTIVE_EMERGENCY_ALERT.level} · {ACTIVE_EMERGENCY_ALERT.category} ·{' '}
										{ACTIVE_EMERGENCY_ALERT.updatedAt}
									</p>
									<p className="text-portal-fg text-sm font-semibold">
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
									className="border-portal-accent/45 bg-portal-bg text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border px-3.5 text-xs font-semibold whitespace-nowrap transition-colors"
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
									className="text-portal-fg-secondary hover:text-portal-fg inline-flex h-9 shrink-0 cursor-pointer items-center border border-white/15 px-3 text-xs font-medium whitespace-nowrap transition-colors hover:border-white/40"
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
									<p className="text-portal-fg-secondary leading-relaxed">
										{ACTIVE_EMERGENCY_ALERT.summary}
									</p>
									<p className="text-portal-muted font-mono text-[11px]">
										Wilayah terdampak: {ACTIVE_EMERGENCY_ALERT.affectedAreas}
									</p>
									<p className="text-portal-muted inline-flex items-center gap-1.5 font-mono text-[11px]">
										<RiShieldCheckLine
											className="text-portal-accent h-3.5 w-3.5"
											aria-hidden="true"
										/>
										<span>{ACTIVE_EMERGENCY_ALERT.legalBasis}</span>
									</p>
								</div>

								<div className="space-y-2 lg:col-span-4">
									<p className="text-portal-accent font-mono text-[11px]">
										Langkah Keselamatan &amp; Titik Evakuasi
									</p>
									<ul className="text-portal-fg-secondary space-y-1.5">
										{ACTIVE_EMERGENCY_ALERT.actionSteps.map((step, idx) => (
											<li key={step} className="flex items-baseline gap-2">
												<span className="text-portal-accent font-mono text-[11px] tabular-nums">
													0{idx + 1}.
												</span>
												<span>{step}</span>
											</li>
										))}
									</ul>
									<div className="border-t border-white/10 pt-2">
										<p className="text-portal-muted mb-1 font-mono text-[11px]">
											Posko Evakuasi Terdekat:
										</p>
										<ul className="text-portal-fg-muted space-y-1">
											{ACTIVE_EMERGENCY_ALERT.evacuationPoints.map((point) => (
												<li key={point}>— {point}</li>
											))}
										</ul>
									</div>
								</div>

								<div className="space-y-2 lg:col-span-3">
									<p className="text-portal-accent font-mono text-[11px]">Hotline Darurat 24 Jam</p>
									<dl className="divide-y divide-white/10 border-y border-white/10">
										{ACTIVE_EMERGENCY_ALERT.hotlines.map((hotline) => (
											<div key={hotline.label} className="py-2">
												<dt className="text-portal-muted">{hotline.label}</dt>
												<dd className="text-portal-fg font-mono text-sm font-semibold tabular-nums">
													{hotline.number}
												</dd>
												<p className="text-portal-muted text-[11px]">{hotline.note}</p>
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
