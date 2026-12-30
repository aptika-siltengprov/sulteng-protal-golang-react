import {
	RiArrowRightUpLine,
	RiFacebookLine,
	RiGlobalLine,
	RiInstagramLine,
	RiLinkedinLine,
	RiTelegramLine,
	RiTiktokLine,
	RiTwitterXLine,
	RiWhatsappLine,
	RiYoutubeLine
} from '@remixicon/react';
import { Link } from '@tanstack/react-router';
import {
	DEFAULT_SITE_SETTINGS,
	buildTelHref,
	buildWhatsappUrl,
	formatWhatsappDisplay,
	getFooterHotlines,
	type SiteSettings,
	type SocialPlatform
} from '@/features/site-settings';

function SocialPlatformIcon({ platform }: { platform: SocialPlatform }) {
	switch (platform) {
		case 'instagram':
			return <RiInstagramLine className="h-3.5 w-3.5" aria-hidden="true" />;
		case 'youtube':
			return <RiYoutubeLine className="h-3.5 w-3.5" aria-hidden="true" />;
		case 'facebook':
			return <RiFacebookLine className="h-3.5 w-3.5" aria-hidden="true" />;
		case 'x':
			return <RiTwitterXLine className="h-3.5 w-3.5" aria-hidden="true" />;
		case 'tiktok':
			return <RiTiktokLine className="h-3.5 w-3.5" aria-hidden="true" />;
		case 'whatsapp':
			return <RiWhatsappLine className="h-3.5 w-3.5" aria-hidden="true" />;
		case 'telegram':
			return <RiTelegramLine className="h-3.5 w-3.5" aria-hidden="true" />;
		case 'linkedin':
			return <RiLinkedinLine className="h-3.5 w-3.5" aria-hidden="true" />;
		case 'website':
			return <RiGlobalLine className="h-3.5 w-3.5" aria-hidden="true" />;
	}
}

interface PortalFooterProps {
	siteSettings?: SiteSettings;
}

function FooterHotlineItem({ hotline }: { hotline: SiteSettings['hotlines'][number] }) {
	return (
		<span className="inline-flex items-center gap-1.5">
			<a href={buildTelHref(hotline.number)} className="hover:text-portal-fg transition-colors">
				{hotline.shortLabel} {hotline.number}
			</a>
			<span aria-hidden="true">·</span>
		</span>
	);
}

function SocialLinkItem({ link }: { link: SiteSettings['socialLinks'][number] }) {
	return (
		<li>
			<a
				href={link.url}
				target="_blank"
				rel="noopener noreferrer"
				aria-label={link.label}
				title={link.label}
				className="text-portal-muted hover:border-portal-accent hover:text-portal-fg inline-flex h-8 w-8 items-center justify-center border border-white/15 transition-colors"
			>
				<SocialPlatformIcon platform={link.platform} />
			</a>
		</li>
	);
}

export function PortalFooter({ siteSettings = DEFAULT_SITE_SETTINGS }: PortalFooterProps) {
	const footerHotlines = getFooterHotlines(siteSettings);

	return (
		<footer className="bg-portal-bg border-t border-white/10">
			<div className="mx-auto max-w-[1440px]">
				<div className="grid grid-cols-1 gap-10 border-b border-white/10 px-6 py-14 lg:grid-cols-12 lg:px-10">
					<div className="space-y-4 lg:col-span-4">
						<Link
							to="/"
							className="font-display text-portal-fg hover:text-portal-accent inline-block text-lg font-bold tracking-[-0.03em] transition-colors"
						>
							{siteSettings.portalDomain}
						</Link>
						<p className="text-portal-muted max-w-sm text-xs leading-relaxed">
							{siteSettings.portalDescription}
						</p>
						<dl className="text-portal-muted space-y-1.5 pt-2 text-xs">
							<div>
								<dt className="sr-only">Alamat</dt>
								<dd>
									{siteSettings.officeName}: {siteSettings.officeAddress}
									{siteSettings.officeMapsUrl ? (
										<>
											{' '}
											<a
												href={siteSettings.officeMapsUrl}
												target="_blank"
												rel="noopener noreferrer"
												className="text-portal-accent hover:text-portal-fg inline-flex items-center gap-0.5 font-mono text-[11px] transition-colors"
											>
												<span>Peta</span>
												<RiArrowRightUpLine className="h-3 w-3" aria-hidden="true" />
											</a>
										</>
									) : null}
								</dd>
							</div>
							{siteSettings.serviceHoursLabel ? (
								<div className="text-portal-subtle font-mono text-[11px]">
									<dt className="sr-only">Jam Layanan</dt>
									<dd>{siteSettings.serviceHoursLabel}</dd>
								</div>
							) : null}
							<div className="font-mono tabular-nums">
								<dt className="sr-only">Kontak</dt>
								<dd className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
									{footerHotlines.map((hotline) => (
										<FooterHotlineItem key={hotline.id} hotline={hotline} />
									))}
									<a
										href={buildTelHref(siteSettings.officePhone)}
										className="hover:text-portal-fg transition-colors"
									>
										{siteSettings.officePhone}
									</a>
									<span aria-hidden="true">·</span>
									<a
										href={`mailto:${siteSettings.officialEmail}`}
										className="hover:text-portal-fg transition-colors"
									>
										{siteSettings.officialEmail}
									</a>
									{siteSettings.helpdeskWhatsapp ? (
										<>
											<span aria-hidden="true">·</span>
											<a
												href={buildWhatsappUrl(siteSettings.helpdeskWhatsapp)}
												target="_blank"
												rel="noopener noreferrer"
												className="hover:text-portal-fg inline-flex items-center gap-1 transition-colors"
											>
												<RiWhatsappLine className="h-3 w-3" aria-hidden="true" />
												<span>{formatWhatsappDisplay(siteSettings.helpdeskWhatsapp)}</span>
											</a>
										</>
									) : null}
								</dd>
							</div>
							<div className="text-portal-subtle font-mono text-[11px]">
								<dt className="sr-only">Standar</dt>
								<dd>{siteSettings.standardsNote}</dd>
							</div>
						</dl>

						{siteSettings.socialLinks.length > 0 ? (
							<ul
								aria-label="Kanal media sosial resmi"
								className="flex flex-wrap items-center gap-2 pt-2"
							>
								{siteSettings.socialLinks.map((link) => (
									<SocialLinkItem key={link.id} link={link} />
								))}
							</ul>
						) : null}
					</div>

					<div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
						<div className="space-y-3">
							<h3 className="text-portal-fg font-mono text-xs">Profil &amp; Luring</h3>
							<ul className="text-portal-muted space-y-2 text-xs">
								<li>
									<Link to="/profil" className="hover:text-portal-fg transition-colors">
										Loket MPP &amp; Jam Layanan
									</Link>
								</li>
								<li>
									<Link to="/profil" className="hover:text-portal-fg transition-colors">
										Direktori Perangkat Daerah
									</Link>
								</li>
								<li>
									<Link to="/profil" className="hover:text-portal-fg transition-colors">
										Privasi Data (UU PDP)
									</Link>
								</li>
								<li>
									<Link to="/profil" className="hover:text-portal-fg transition-colors">
										Pernyataan Aksesibilitas
									</Link>
								</li>
							</ul>
						</div>

						<div className="space-y-3">
							<h3 className="text-portal-fg font-mono text-xs">Layanan Utama</h3>
							<ul className="text-portal-muted space-y-2 text-xs">
								<li>
									<Link to="/layanan" className="hover:text-portal-fg transition-colors">
										Pajak Kendaraan e-Samsat
									</Link>
								</li>
								<li>
									<Link to="/layanan" className="hover:text-portal-fg transition-colors">
										PPDB SMA/SMK &amp; Beasiswa
									</Link>
								</li>
								<li>
									<Link to="/layanan" className="hover:text-portal-fg transition-colors">
										OSS RBA &amp; Lowongan BLK
									</Link>
								</li>
								<li>
									<Link
										to="/ppid"
										hash="permohonan"
										search={{ type: 'Pengaduan Layanan Publik (SP4N)' }}
										className="hover:text-portal-fg transition-colors"
									>
										Pengaduan SP4N-LAPOR!
									</Link>
								</li>
							</ul>
						</div>

						<div className="space-y-3">
							<h3 className="text-portal-fg font-mono text-xs">Transparansi</h3>
							<ul className="text-portal-muted space-y-2 text-xs">
								<li>
									<Link to="/transparansi" className="hover:text-portal-fg transition-colors">
										Realisasi APBD &amp; LKPD WTP
									</Link>
								</li>
								<li>
									<Link to="/transparansi" className="hover:text-portal-fg transition-colors">
										JDIH Perda &amp; Pergub
									</Link>
								</li>
								<li>
									<Link
										to="/transparansi"
										hash="lpse"
										className="hover:text-portal-fg transition-colors"
									>
										Tender LPSE &amp; RUP
									</Link>
								</li>
								<li>
									<Link
										to="/transparansi"
										hash="satu-data"
										className="hover:text-portal-fg transition-colors"
									>
										Satu Data Terbuka (CSV)
									</Link>
								</li>
							</ul>
						</div>

						<div className="space-y-3">
							<h3 className="text-portal-fg font-mono text-xs">Partisipasi &amp; PPID</h3>
							<ul className="text-portal-muted space-y-2 text-xs">
								<li>
									<Link to="/ppid" className="hover:text-portal-fg transition-colors">
										Permohonan &amp; Tiket PPID
									</Link>
								</li>
								<li>
									<Link to="/acara" className="hover:text-portal-fg transition-colors">
										Kalender &amp; Agenda Acara Daerah
									</Link>
								</li>
								<li>
									<Link to="/berita" className="hover:text-portal-fg transition-colors">
										Berita &amp; Uji Publik Raperda
									</Link>
								</li>
								<li>
									<Link to="/media" className="hover:text-portal-fg transition-colors">
										Video &amp; Foto Kegiatan
									</Link>
								</li>
								<li>
									<Link to="/halaman" className="hover:text-portal-fg transition-colors">
										Halaman Dinamis (Acak Blok)
									</Link>
								</li>
								<li>
									<Link to="/blok" className="hover:text-portal-fg transition-colors">
										Katalog Semua Blok (22 Modul)
									</Link>
								</li>
							</ul>
						</div>
					</div>
				</div>

				<div className="text-portal-subtle flex flex-col justify-between gap-4 px-6 py-6 text-xs sm:flex-row sm:items-center lg:px-10">
					<p className="font-mono">{siteSettings.copyrightText}</p>
					<button
						type="button"
						onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
						className="text-portal-muted hover:text-portal-fg cursor-pointer text-left font-mono transition-colors"
					>
						Kembali ke atas
					</button>
				</div>
			</div>
		</footer>
	);
}
