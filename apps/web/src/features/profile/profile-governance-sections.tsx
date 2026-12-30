import {
	DEFAULT_SITE_SETTINGS,
	HotlineIconView,
	buildTelHref,
	getFooterHotlines,
	type SiteSettings
} from '@/features/site-settings';
import {
	ACCESSIBILITY_COMMITMENT,
	HISTORY_MILESTONES,
	OFFLINE_SERVICE_COUNTERS,
	UU_PDP_RIGHTS
} from './model.mock';

function OfflineCounterHotlineItem({ hotline }: { hotline: SiteSettings['hotlines'][number] }) {
	return (
		<span className="inline-flex items-center gap-1">
			<a
				href={buildTelHref(hotline.number)}
				className="hover:text-portal-fg inline-flex items-center gap-1 transition-colors"
			>
				<HotlineIconView icon={hotline.icon} className="h-3 w-3 shrink-0" />
				<span>
					{hotline.shortLabel} {hotline.number}
				</span>
			</a>
			<span aria-hidden="true"> · </span>
		</span>
	);
}

export function ProfileHistorySection() {
	return (
		<section aria-labelledby="sejarah-heading" className="bg-portal-bg">
			<div className="mx-auto max-w-[1440px]">
				<div className="border-b border-white/10 px-6 py-12 lg:px-10 lg:py-14">
					<p className="text-portal-muted font-mono text-xs">
						04. Sejarah &amp; Tonggak Transformasi Pemerintahan
					</p>
					<h2
						id="sejarah-heading"
						className="font-display text-portal-fg mt-3 text-2xl font-bold tracking-[-0.025em] sm:text-3xl"
					>
						Jejak kelembagaan menuju pemerintahan digital.
					</h2>
				</div>

				<div className="grid grid-cols-1 divide-y divide-white/10 md:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
					{HISTORY_MILESTONES.map((item) => (
						<div key={item.year} className="space-y-3 px-6 py-8 lg:px-8 lg:py-10">
							<p className="font-display text-portal-accent text-3xl font-bold tracking-[-0.03em] tabular-nums">
								{item.year}
							</p>
							<h3 className="font-display text-portal-fg text-base leading-snug font-bold">
								{item.title}
							</h3>
							<p className="text-portal-muted text-xs leading-relaxed">{item.summary}</p>
						</div>
					))}
				</div>
			</div>
		</section>
	);
}

export function ProfileOfflineCountersSection({
	siteSettings = DEFAULT_SITE_SETTINGS
}: {
	siteSettings?: SiteSettings;
}) {
	const hotlines = getFooterHotlines(siteSettings);

	return (
		<section
			id="loket-luring"
			aria-labelledby="loket-heading"
			className="bg-portal-surface border-t border-white/10"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="flex flex-col justify-between gap-4 border-b border-white/10 px-6 py-12 lg:flex-row lg:items-end lg:px-10">
					<div className="max-w-2xl space-y-2">
						<p className="text-portal-accent font-mono text-xs">
							05. Akses Tatap Muka, Telepon &amp; Pendampingan Digital
						</p>
						<h2
							id="loket-heading"
							className="font-display text-portal-fg text-2xl font-bold tracking-[-0.025em] sm:text-3xl"
						>
							Loket luring bagi warga tanpa internet atau butuh pendampingan.
						</h2>
					</div>
					<p className="text-portal-muted font-mono text-xs tabular-nums">
						{hotlines.map((hotline) => (
							<OfflineCounterHotlineItem key={hotline.id} hotline={hotline} />
						))}
						Telepon Kantor{' '}
						<a
							href={buildTelHref(siteSettings.officePhone)}
							className="hover:text-portal-fg transition-colors"
						>
							{siteSettings.officePhone}
						</a>
					</p>
				</div>

				<div className="grid grid-cols-1 divide-y divide-white/10 lg:grid-cols-3 lg:divide-x lg:divide-y-0">
					{OFFLINE_SERVICE_COUNTERS.map((counter) => (
						<div key={counter.id} className="flex flex-col justify-between gap-5 p-6 lg:p-8">
							<div className="space-y-2.5">
								<p className="text-portal-accent font-mono text-xs">{counter.region}</p>
								<h3 className="font-display text-portal-fg text-lg leading-snug font-bold">
									{counter.name}
								</h3>
								<p className="text-portal-fg-secondary text-xs leading-relaxed">
									{counter.address}
								</p>
								<p className="text-portal-muted font-mono text-xs tabular-nums">
									{counter.hours} · {counter.phone}
								</p>
							</div>
							<div className="space-y-2 border-t border-white/10 pt-4 text-xs">
								<p className="text-portal-fg-muted">{counter.assistedDigital}</p>
								<p className="text-portal-muted font-mono text-[11px]">
									Layanan: {counter.services}
								</p>
							</div>
						</div>
					))}
				</div>
			</div>
		</section>
	);
}

export function ProfilePrivacySection({
	siteSettings = DEFAULT_SITE_SETTINGS
}: {
	siteSettings?: SiteSettings;
}) {
	return (
		<section
			id="privasi-aksesibilitas"
			aria-labelledby="privasi-heading"
			className="bg-portal-bg border-t border-white/10"
		>
			<div className="mx-auto grid max-w-[1440px] grid-cols-1 lg:grid-cols-12">
				<div className="space-y-6 border-b border-white/10 p-6 lg:col-span-7 lg:border-r lg:border-b-0 lg:p-10">
					<div className="space-y-2">
						<p className="text-portal-accent font-mono text-xs">
							06. Kebijakan Privasi &amp; Hak Data Pribadi (UU PDP No. 27 Tahun 2022)
						</p>
						<h2
							id="privasi-heading"
							className="font-display text-portal-fg text-2xl font-bold tracking-[-0.025em]"
						>
							Bagaimana kami melindungi data pribadi warga.
						</h2>
					</div>

					<div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
						{UU_PDP_RIGHTS.map((right) => (
							<div
								key={right.index}
								className="bg-portal-surface-hover space-y-1.5 border border-white/10 p-4"
							>
								<p className="text-portal-accent font-mono text-xs tabular-nums">{right.index}.</p>
								<h3 className="font-display text-portal-fg text-sm font-bold">{right.title}</h3>
								<p className="text-portal-muted text-xs leading-relaxed">{right.detail}</p>
							</div>
						))}
					</div>
				</div>

				<div className="bg-portal-surface flex flex-col justify-between gap-6 p-6 lg:col-span-5 lg:p-10">
					<div className="space-y-4">
						<p className="text-portal-accent font-mono text-xs">Pernyataan Aksesibilitas Digital</p>
						<h3 className="font-display text-portal-fg text-xl font-bold">
							{ACCESSIBILITY_COMMITMENT.standard}
						</h3>
						<ul className="text-portal-fg-secondary space-y-3 border-y border-white/10 py-4 text-xs">
							{ACCESSIBILITY_COMMITMENT.features.map((feat, idx) => (
								<li key={feat} className="flex items-baseline gap-2.5">
									<span className="text-portal-accent font-mono tabular-nums">0{idx + 1}.</span>
									<span className="leading-relaxed">{feat}</span>
								</li>
							))}
						</ul>
						<p className="text-portal-muted text-xs leading-relaxed">
							Membutuhkan dokumen dalam format suara, huruf besar, atau pendampingan? Hubungi{' '}
							{siteSettings.agencyName} di{' '}
							<a
								href={buildTelHref(siteSettings.officePhone)}
								className="text-portal-fg hover:text-portal-accent font-mono transition-colors"
							>
								{siteSettings.officePhone}
							</a>{' '}
							atau{' '}
							<a
								href={`mailto:${siteSettings.officialEmail}`}
								className="text-portal-fg hover:text-portal-accent font-mono transition-colors"
							>
								{siteSettings.officialEmail}
							</a>
							.
						</p>
					</div>
				</div>
			</div>
		</section>
	);
}
