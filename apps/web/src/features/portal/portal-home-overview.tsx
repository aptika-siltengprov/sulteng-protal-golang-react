import { RiArrowRightUpLine, RiFilmLine, RiImageLine, RiPlayFill } from '@remixicon/react';
import { PortalEventsHomeBlock } from './events/portal-events-home-block';
import { DAILY_ESSENTIALS_PULSE } from './model.civic-data';
import { ACTIVITY_PHOTOS, ACTIVITY_VIDEOS, NEWS_ARTICLES, PUBLIC_SERVICES } from './model.data';
import type { PortalEvent } from './model.events-data';
import type {
	ActivityPhoto,
	ActivityVideo,
	NewsArticle,
	PortalRoute,
	PublicServiceItem
} from './model.types';
import { ResilientImage } from './resilient-image';
import { Reveal } from './reveal';

interface PortalHomeOverviewProps {
	events: readonly PortalEvent[];
	onNavigate: (route: PortalRoute) => void;
	onSelectService: (service: PublicServiceItem) => void;
	onSelectArticle: (article: NewsArticle) => void;
	onOpenEvent: (eventId: string) => void;
	onOpenMediaVideo: (video: ActivityVideo) => void;
	onOpenMediaPhoto: (photo: ActivityPhoto) => void;
	onOpenComplaintPage: () => void;
}

export function PortalHomeOverview({
	events,
	onNavigate,
	onSelectService,
	onSelectArticle,
	onOpenEvent,
	onOpenMediaVideo,
	onOpenMediaPhoto,
	onOpenComplaintPage
}: PortalHomeOverviewProps) {
	const priorityServices = PUBLIC_SERVICES.slice(0, 6);
	const leadNews = NEWS_ARTICLES[0];
	const recentNews = NEWS_ARTICLES.slice(1, 3);
	const featuredVideo = ACTIVITY_VIDEOS[0]!;
	const featuredPhotos = ACTIVITY_PHOTOS.slice(0, 2);

	return (
		<>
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

			<section
				aria-labelledby="home-layanan-heading"
				className="border-b border-white/10 bg-[#0B0B0C]"
			>
				<div className="mx-auto max-w-[1440px]">
					<div className="flex flex-col justify-between gap-6 border-b border-white/10 px-6 py-12 lg:flex-row lg:items-end lg:px-10 lg:py-16">
						<div className="max-w-xl space-y-3">
							<p className="font-mono text-xs text-[#8E8E95]">
								01. Layanan Sehari-hari · Tanpa Perlu Menebak Dinas
							</p>
							<h2
								id="home-layanan-heading"
								className="font-display text-[clamp(1.85rem,3.3vw,2.85rem)] leading-[1.03] font-bold tracking-[-0.03em] [text-wrap:balance] text-[#F4F4F0]"
							>
								Pajak, sekolah, kesehatan, kerja, izin usaha &amp; transportasi.
							</h2>
						</div>

						<button
							type="button"
							onClick={() => onNavigate('/layanan')}
							className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 border border-white/20 px-4 text-xs font-semibold whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:bg-[#FF4D24] hover:text-[#0B0B0C]"
						>
							<span>Buka Semua {PUBLIC_SERVICES.length} Layanan &amp; Filter Persona</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
						</button>
					</div>

					<div className="grid grid-cols-1 divide-y divide-white/10 md:grid-cols-2 lg:grid-cols-3 lg:divide-y-0">
						{priorityServices.map((service, idx) => (
							<Reveal
								key={service.id}
								delayMs={idx * 40}
								className={`flex flex-col justify-between gap-6 border-b border-white/10 p-6 lg:p-8 ${
									idx % 3 !== 2 ? 'lg:border-r' : ''
								} ${idx % 2 === 0 ? 'md:border-r lg:border-r' : ''} ${
									idx < 3 ? 'bg-[#0F0F12]' : 'bg-[#0B0B0C]'
								}`}
							>
								<div className="space-y-3">
									<div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[#8E8E95]">
										<span>
											<span className="text-[#FF4D24] tabular-nums">{service.index}.</span>{' '}
											{service.lifeEvent}
										</span>
										<span className="text-[#D4D4D8]">{service.jurisdiction}</span>
									</div>
									<h3 className="font-display text-lg leading-snug font-bold tracking-[-0.02em] text-[#F4F4F0]">
										{service.title}
									</h3>
									<p className="text-xs leading-relaxed text-[#8E8E95]">{service.summary}</p>
									<p className="font-mono text-[11px] text-[#A1A1AA] tabular-nums">
										Waktu: {service.sla} · Biaya: {service.fee.split('(')[0]?.trim() ?? ''}
									</p>
								</div>

								<div className="flex items-center justify-between gap-4 border-t border-white/10 pt-4">
									<p className="truncate text-xs text-[#8E8E95]">{service.agency}</p>
									<button
										type="button"
										onClick={() => onSelectService(service)}
										className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-semibold whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
									>
										<span>6 Standar &amp; Syarat</span>
										<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
									</button>
								</div>
							</Reveal>
						))}
					</div>
				</div>
			</section>

			<section
				aria-label="Pintu masuk transparansi, pengaduan, dan layanan luring"
				className="border-b border-white/10 bg-[#0B0B0C]"
			>
				<div className="mx-auto max-w-[1440px]">
					<div className="grid grid-cols-1 divide-y divide-white/10 lg:grid-cols-3 lg:divide-x lg:divide-y-0">
						<div className="flex flex-col justify-between gap-6 bg-[#0F0F12] p-6 lg:p-10">
							<div className="space-y-3">
								<p className="font-mono text-xs text-[#FF4D24]">
									02. Uang Rakyat, Regulasi &amp; Data Terbuka
								</p>
								<h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-[#F4F4F0]">
									APBD 2026, Perda JDIH, Tender LPSE &amp; CSV Satu Data.
								</h2>
								<p className="text-sm leading-relaxed text-[#8E8E95]">
									Periksa pagu dan serapan APBD 2026 (89,7% · Rp 5,24 T dari Rp 5,84 T), LKPD
									Audited WTP BPK RI, cari Perda/Pergub di JDIH, cek tender LPSE, serta unduh CSV
									Satu Data Sulawesi Tengah.
								</p>
							</div>
							<button
								type="button"
								onClick={() => onNavigate('/transparansi')}
								className="inline-flex h-10 w-fit cursor-pointer items-center gap-2 border border-white/20 px-4 text-xs font-semibold text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:bg-[#FF4D24] hover:text-[#0B0B0C]"
							>
								<span>Buka Transparansi, JDIH &amp; LPSE</span>
								<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
							</button>
						</div>

						<div className="flex flex-col justify-between gap-6 p-6 lg:p-10">
							<div className="space-y-3">
								<p className="font-mono text-xs text-[#FF4D24]">
									03. Pengaduan Tanpa Salah Pintu &amp; PPID
								</p>
								<h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-[#F4F4F0]">
									Laporkan jalan rusak, pungli, atau ajukan informasi PPID.
								</h2>
								<p className="text-sm leading-relaxed text-[#8E8E95]">
									Tersedia Mode Anonim/Rahasia, penyaluran otomatis No Wrong Door (maks. 60 hari
									kerja atau eskalasi Ombudsman RI), pelacakan tiket, dan form PPID 10 hari kerja.
								</p>
							</div>
							<div className="flex flex-wrap items-center gap-3">
								<button
									type="button"
									onClick={onOpenComplaintPage}
									className="inline-flex h-10 w-fit cursor-pointer items-center gap-2 bg-[#FF4D24] px-4 text-xs font-semibold text-[#0B0B0C] transition-colors hover:bg-[#FF623D]"
								>
									<span>Lapor Masalah (Mode Anonim)</span>
									<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
								</button>
								<button
									type="button"
									onClick={() => onNavigate('/ppid')}
									className="inline-flex h-10 w-fit cursor-pointer items-center gap-2 border border-white/20 px-4 text-xs font-semibold text-[#F4F4F0] transition-colors hover:border-white/45"
								>
									<span>Arsip PPID &amp; Tiket</span>
								</button>
							</div>
						</div>

						<div className="flex flex-col justify-between gap-6 bg-[#0F0F12] p-6 lg:p-10">
							<div className="space-y-3">
								<p className="font-mono text-xs text-[#FF4D24]">
									04. Loket Luring, Kontak &amp; Privasi Data
								</p>
								<h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-[#F4F4F0]">
									Alamat kantor, loket MPP, direktori OPD &amp; hak UU PDP.
								</h2>
								<p className="text-sm leading-relaxed text-[#8E8E95]">
									Bantuan tatap muka bagi warga tanpa internet, jam loket Mal Pelayanan Publik,
									profil pimpinan &amp; OPD, serta jaminan 9 hak perlindungan data pribadi warga.
								</p>
							</div>
							<button
								type="button"
								onClick={() => onNavigate('/profil')}
								className="inline-flex h-10 w-fit cursor-pointer items-center gap-2 border border-white/20 px-4 text-xs font-semibold text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:bg-[#FF4D24] hover:text-[#0B0B0C]"
							>
								<span>Lihat Loket Luring &amp; Profil</span>
								<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
							</button>
						</div>
					</div>
				</div>
			</section>

			<PortalEventsHomeBlock events={events} onNavigate={onNavigate} onOpenEvent={onOpenEvent} />

			<section aria-labelledby="home-media-heading" className="bg-[#0B0B0C]">
				<div className="mx-auto max-w-[1440px]">
					<div className="grid grid-cols-1 lg:grid-cols-12">
						<div className="divide-y divide-white/10 border-b border-white/10 lg:col-span-7 lg:border-r lg:border-b-0">
							<div className="flex flex-wrap items-end justify-between gap-4 px-6 py-10 lg:px-10">
								<div className="space-y-2">
									<p className="font-mono text-xs text-[#8E8E95]">
										06. Berita, Konsultasi Kebijakan &amp; Siaran Pers
									</p>
									<h2
										id="home-media-heading"
										className="font-display text-2xl font-bold tracking-[-0.025em] text-[#F4F4F0] sm:text-3xl"
									>
										Publikasi resmi &amp; partisipasi warga.
									</h2>
								</div>
								<button
									type="button"
									onClick={() => onNavigate('/berita')}
									className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3.5 text-xs font-semibold whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
								>
									<span>Berita &amp; Uji Publik Raperda</span>
									<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
								</button>
							</div>

							{leadNews && (
								<article className="space-y-5 px-6 py-8 lg:px-10">
									{leadNews.image && (
										<div className="aspect-[16/9] w-full overflow-hidden border border-white/10 bg-[#131316]">
											<ResilientImage
												src={leadNews.image}
												alt={leadNews.imageAlt ?? leadNews.title}
												title={leadNews.title}
												className="h-full w-full"
											/>
										</div>
									)}
									<div className="space-y-2.5">
										<p className="font-mono text-xs text-[#8E8E95]">
											<span className="text-[#FF4D24]">{leadNews.category}</span> · {leadNews.date}{' '}
											· {leadNews.author}
										</p>
										<h3 className="font-display text-xl leading-snug font-bold tracking-[-0.02em] text-[#F4F4F0] sm:text-2xl">
											{leadNews.title}
										</h3>
										<p className="text-sm leading-relaxed text-[#8E8E95]">{leadNews.excerpt}</p>
									</div>
									<button
										type="button"
										onClick={() => onSelectArticle(leadNews)}
										className="inline-flex h-10 cursor-pointer items-center gap-1.5 bg-[#F4F4F0] px-4 text-xs font-semibold text-[#0B0B0C] transition-colors hover:bg-[#FF4D24]"
									>
										<span>Baca Siaran Pers</span>
										<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
									</button>
								</article>
							)}

							<div className="divide-y divide-white/10">
								{recentNews.map((article) => (
									<div
										key={article.id}
										className="flex flex-col justify-between gap-4 px-6 py-6 transition-colors hover:bg-[#111114] sm:flex-row sm:items-center lg:px-10"
									>
										<div className="space-y-1.5">
											<p className="font-mono text-xs text-[#8E8E95]">
												<span className="text-[#FF4D24]">{article.category}</span> · {article.date}
											</p>
											<h3 className="font-display text-base leading-snug font-bold text-[#F4F4F0]">
												{article.title}
											</h3>
										</div>
										<button
											type="button"
											onClick={() => onSelectArticle(article)}
											className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 border border-white/15 px-3 text-xs font-semibold whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
										>
											<span>Baca</span>
											<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
										</button>
									</div>
								))}
							</div>
						</div>

						<div className="flex flex-col divide-y divide-white/10 bg-[#0E0E11] lg:col-span-5">
							<div className="flex flex-wrap items-end justify-between gap-4 px-6 py-10 lg:px-8">
								<div className="space-y-2">
									<p className="font-mono text-xs text-[#FF4D24]">07. Media Kegiatan</p>
									<h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-[#F4F4F0]">
										Video &amp; foto lapangan.
									</h2>
								</div>
								<button
									type="button"
									onClick={() => onNavigate('/media')}
									className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3.5 text-xs font-semibold whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
								>
									<span>Buka Galeri Media</span>
									<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
								</button>
							</div>

							<div className="space-y-4 p-6 lg:p-8">
								<div className="flex items-center justify-between font-mono text-xs text-[#8E8E95]">
									<span className="inline-flex items-center gap-1.5 text-[#FF4D24]">
										<RiFilmLine className="h-3.5 w-3.5" aria-hidden="true" />
										<span>Video Kegiatan Terbaru</span>
									</span>
									<span className="tabular-nums">{featuredVideo.durationLabel}</span>
								</div>

								<button
									type="button"
									onClick={() => onOpenMediaVideo(featuredVideo)}
									className="group relative block aspect-[16/9] w-full cursor-pointer overflow-hidden border border-white/15 bg-[#131316] text-left"
								>
									<ResilientImage
										src={featuredVideo.poster}
										alt={featuredVideo.posterAlt}
										title={featuredVideo.title}
										className="h-full w-full"
										imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
									/>
									<div
										aria-hidden="true"
										className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0B0C]/85 via-[#0B0B0C]/25 to-transparent"
									/>
									<span
										aria-hidden="true"
										className="absolute top-1/2 left-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center bg-[#FF4D24] text-[#0B0B0C] transition-transform duration-150 group-hover:scale-105"
									>
										<RiPlayFill className="ml-0.5 h-5 w-5" />
									</span>
									<span className="absolute right-3 bottom-3 bg-[#0B0B0C]/85 px-2 py-0.5 font-mono text-[11px] text-[#F4F4F0] tabular-nums">
										{featuredVideo.code} · {featuredVideo.durationLabel}
									</span>
								</button>

								<div className="space-y-1.5">
									<p className="font-mono text-xs text-[#8E8E95]">
										{featuredVideo.topic} · {featuredVideo.date} · {featuredVideo.location}
									</p>
									<h3 className="font-display text-lg leading-snug font-bold text-[#F4F4F0]">
										{featuredVideo.title}
									</h3>
								</div>
							</div>

							<div className="space-y-4 p-6 lg:p-8">
								<div className="flex items-center justify-between font-mono text-xs text-[#8E8E95]">
									<span className="inline-flex items-center gap-1.5 text-[#F4F4F0]">
										<RiImageLine className="h-3.5 w-3.5 text-[#FF4D24]" aria-hidden="true" />
										<span>Foto Kegiatan Terkini</span>
									</span>
									<span>{ACTIVITY_PHOTOS.length} Album</span>
								</div>

								<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
									{featuredPhotos.map((photo) => (
										<button
											key={photo.id}
											type="button"
											onClick={() => onOpenMediaPhoto(photo)}
											className="group cursor-pointer space-y-2.5 text-left"
										>
											<div className="aspect-[16/10] w-full overflow-hidden border border-white/10 bg-[#131316]">
												<ResilientImage
													src={photo.image}
													alt={photo.imageAlt}
													title={photo.title}
													className="h-full w-full"
													imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
												/>
											</div>
											<p className="font-mono text-[11px] text-[#8E8E95]">
												{photo.date} · {photo.frameCount} Foto
											</p>
											<p className="font-display text-sm leading-snug font-semibold text-[#F4F4F0] transition-colors group-hover:text-[#FF4D24]">
												{photo.title}
											</p>
										</button>
									))}
								</div>
							</div>
						</div>
					</div>
				</div>
			</section>
		</>
	);
}
