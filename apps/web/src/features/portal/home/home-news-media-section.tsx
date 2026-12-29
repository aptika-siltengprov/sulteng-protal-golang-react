import { RiArrowRightUpLine, RiFilmLine, RiImageLine, RiPlayFill } from '@remixicon/react';
import { ACTIVITY_PHOTOS, ACTIVITY_VIDEOS, NEWS_ARTICLES } from '../model.data';
import type { ActivityPhoto, ActivityVideo, NewsArticle, PortalRoute } from '../model.types';
import { ResilientImage } from '../resilient-image';

interface HomeNewsMediaSectionProps {
	onNavigate: (route: PortalRoute) => void;
	onSelectArticle: (article: NewsArticle) => void;
	onOpenMediaVideo: (video: ActivityVideo) => void;
	onOpenMediaPhoto: (photo: ActivityPhoto) => void;
}

export function HomeNewsMediaSection({
	onNavigate,
	onSelectArticle,
	onOpenMediaVideo,
	onOpenMediaPhoto
}: HomeNewsMediaSectionProps) {
	const leadNews = NEWS_ARTICLES[0];
	const recentNews = NEWS_ARTICLES.slice(1, 3);
	const featuredVideo = ACTIVITY_VIDEOS[0]!;
	const featuredPhotos = ACTIVITY_PHOTOS.slice(0, 2);

	return (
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
										<span className="text-[#FF4D24]">{leadNews.category}</span> · {leadNews.date} ·{' '}
										{leadNews.author}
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
	);
}
