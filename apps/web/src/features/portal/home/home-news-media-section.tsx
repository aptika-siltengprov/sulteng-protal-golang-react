import { RiArrowRightUpLine, RiFilmLine, RiImageLine, RiPlayFill } from '@remixicon/react';
import { ResilientImage, type PortalRoute } from '@/components/portal';
import { NEWS_ARTICLES, type NewsArticle } from '@/features/articles';
import {
	ACTIVITY_PHOTOS,
	ACTIVITY_VIDEOS,
	type ActivityPhoto,
	type ActivityVideo
} from '@/features/media';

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
		<section aria-labelledby="home-media-heading" className="bg-portal-bg">
			<div className="mx-auto max-w-[1440px]">
				<div className="grid grid-cols-1 lg:grid-cols-12">
					<div className="divide-y divide-white/10 border-b border-white/10 lg:col-span-7 lg:border-r lg:border-b-0">
						<div className="flex flex-wrap items-end justify-between gap-4 px-6 py-10 lg:px-10">
							<div className="space-y-2">
								<p className="text-portal-muted font-mono text-xs">
									06. Berita, Konsultasi Kebijakan &amp; Siaran Pers
								</p>
								<h2
									id="home-media-heading"
									className="font-display text-portal-fg text-2xl font-bold tracking-[-0.025em] sm:text-3xl"
								>
									Publikasi resmi &amp; partisipasi warga.
								</h2>
							</div>
							<button
								type="button"
								onClick={() => onNavigate('/berita')}
								className="text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3.5 text-xs font-semibold whitespace-nowrap transition-colors"
							>
								<span>Berita &amp; Uji Publik Raperda</span>
								<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
							</button>
						</div>

						{leadNews && (
							<article className="space-y-5 px-6 py-8 lg:px-10">
								{leadNews.image && (
									<div className="bg-portal-elevated aspect-[16/9] w-full overflow-hidden border border-white/10">
										<ResilientImage
											src={leadNews.image}
											alt={leadNews.imageAlt ?? leadNews.title}
											title={leadNews.title}
											className="h-full w-full"
										/>
									</div>
								)}
								<div className="space-y-2.5">
									<p className="text-portal-muted font-mono text-xs">
										<span className="text-portal-accent">{leadNews.category}</span> ·{' '}
										{leadNews.date} · {leadNews.author}
									</p>
									<h3 className="font-display text-portal-fg text-xl leading-snug font-bold tracking-[-0.02em] sm:text-2xl">
										{leadNews.title}
									</h3>
									<p className="text-portal-muted text-sm leading-relaxed">{leadNews.excerpt}</p>
								</div>
								<button
									type="button"
									onClick={() => onSelectArticle(leadNews)}
									className="bg-portal-fg text-portal-bg hover:bg-portal-accent inline-flex h-10 cursor-pointer items-center gap-1.5 px-4 text-xs font-semibold transition-colors"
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
									className="hover:bg-portal-surface-hover flex flex-col justify-between gap-4 px-6 py-6 transition-colors sm:flex-row sm:items-center lg:px-10"
								>
									<div className="space-y-1.5">
										<p className="text-portal-muted font-mono text-xs">
											<span className="text-portal-accent">{article.category}</span> ·{' '}
											{article.date}
										</p>
										<h3 className="font-display text-portal-fg text-base leading-snug font-bold">
											{article.title}
										</h3>
									</div>
									<button
										type="button"
										onClick={() => onSelectArticle(article)}
										className="text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 border border-white/15 px-3 text-xs font-semibold whitespace-nowrap transition-colors"
									>
										<span>Baca</span>
										<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
									</button>
								</div>
							))}
						</div>
					</div>

					<div className="bg-portal-surface flex flex-col divide-y divide-white/10 lg:col-span-5">
						<div className="flex flex-wrap items-end justify-between gap-4 px-6 py-10 lg:px-8">
							<div className="space-y-2">
								<p className="text-portal-accent font-mono text-xs">07. Media Kegiatan</p>
								<h2 className="font-display text-portal-fg text-2xl font-bold tracking-[-0.025em]">
									Video &amp; foto lapangan.
								</h2>
							</div>
							<button
								type="button"
								onClick={() => onNavigate('/media')}
								className="text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3.5 text-xs font-semibold whitespace-nowrap transition-colors"
							>
								<span>Buka Galeri Media</span>
								<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
							</button>
						</div>

						<div className="space-y-4 p-6 lg:p-8">
							<div className="text-portal-muted flex items-center justify-between font-mono text-xs">
								<span className="text-portal-accent inline-flex items-center gap-1.5">
									<RiFilmLine className="h-3.5 w-3.5" aria-hidden="true" />
									<span>Video Kegiatan Terbaru</span>
								</span>
								<span className="tabular-nums">{featuredVideo.durationLabel}</span>
							</div>

							<button
								type="button"
								onClick={() => onOpenMediaVideo(featuredVideo)}
								className="group bg-portal-elevated relative block aspect-[16/9] w-full cursor-pointer overflow-hidden border border-white/15 text-left"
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
									className="from-portal-bg/85 via-portal-bg/25 pointer-events-none absolute inset-0 bg-gradient-to-t to-transparent"
								/>
								<span
									aria-hidden="true"
									className="bg-portal-accent text-portal-bg absolute top-1/2 left-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center transition-transform duration-150 group-hover:scale-105"
								>
									<RiPlayFill className="ml-0.5 h-5 w-5" />
								</span>
								<span className="bg-portal-bg/85 text-portal-fg absolute right-3 bottom-3 px-2 py-0.5 font-mono text-[11px] tabular-nums">
									{featuredVideo.code} · {featuredVideo.durationLabel}
								</span>
							</button>

							<div className="space-y-1.5">
								<p className="text-portal-muted font-mono text-xs">
									{featuredVideo.topic} · {featuredVideo.date} · {featuredVideo.location}
								</p>
								<h3 className="font-display text-portal-fg text-lg leading-snug font-bold">
									{featuredVideo.title}
								</h3>
							</div>
						</div>

						<div className="space-y-4 p-6 lg:p-8">
							<div className="text-portal-muted flex items-center justify-between font-mono text-xs">
								<span className="text-portal-fg inline-flex items-center gap-1.5">
									<RiImageLine className="text-portal-accent h-3.5 w-3.5" aria-hidden="true" />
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
										<div className="bg-portal-elevated aspect-[16/10] w-full overflow-hidden border border-white/10">
											<ResilientImage
												src={photo.image}
												alt={photo.imageAlt}
												title={photo.title}
												className="h-full w-full"
												imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
											/>
										</div>
										<p className="text-portal-muted font-mono text-[11px]">
											{photo.date} · {photo.frameCount} Foto
										</p>
										<p className="font-display text-portal-fg group-hover:text-portal-accent text-sm leading-snug font-semibold transition-colors">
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
