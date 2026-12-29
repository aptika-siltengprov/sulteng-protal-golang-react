import { RiArrowRightUpLine, RiCheckLine, RiShareLine } from '@remixicon/react';
import { useMemo, useState } from 'react';
import { filterByCategory } from '../model';
import { NEWS_ARTICLES, NEWS_CATEGORIES, REGIONAL_AGENDA, SERVICE_HOURS } from '../model.data';
import type { AgendaItem, NewsArticle, NewsCategory } from '../model.types';
import { ResilientImage } from '../resilient-image';
import { Reveal } from '../reveal';

function SecondaryNewsRow({
	article,
	onSelect
}: {
	article: NewsArticle;
	onSelect: (article: NewsArticle) => void;
}) {
	return (
		<article className="group flex flex-col justify-between gap-5 px-6 py-7 transition-colors hover:bg-[#111114] sm:flex-row sm:items-center lg:px-10">
			<div className="max-w-xl space-y-2.5">
				<div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#8E8E95]">
					<span className="text-[#FF4D24]">{article.category}</span>
					<span aria-hidden="true">·</span>
					<span className="tabular-nums">{article.date}</span>
					<span aria-hidden="true">·</span>
					<span>{article.readTime}</span>
					<span aria-hidden="true">·</span>
					<span>{article.author}</span>
				</div>

				<h3 className="font-display text-lg leading-snug font-bold tracking-[-0.02em] text-[#F4F4F0] sm:text-xl">
					{article.title}
				</h3>

				<p className="text-sm leading-relaxed text-[#8E8E95]">{article.excerpt}</p>
			</div>

			<div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end">
				<button
					type="button"
					onClick={() => onSelect(article)}
					className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3.5 text-xs font-semibold whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
				>
					<span>Baca Artikel</span>
					<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
				</button>
			</div>
		</article>
	);
}

function AgendaRow({
	agenda,
	onSelect
}: {
	agenda: AgendaItem;
	onSelect: (agenda: AgendaItem) => void;
}) {
	return (
		<button
			type="button"
			onClick={() => onSelect(agenda)}
			className="group flex w-full cursor-pointer items-start gap-4 py-4 text-left transition-colors hover:text-[#FF4D24] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF4D24]"
		>
			<div className="flex w-12 shrink-0 flex-col items-center border border-white/15 bg-[#0B0B0C] py-2 font-mono">
				<span className="text-base leading-none font-semibold text-[#F4F4F0] tabular-nums">
					{agenda.date}
				</span>
				<span className="mt-1 text-[10px] text-[#FF4D24]">{agenda.month}</span>
			</div>

			<div className="min-w-0 flex-1 space-y-1">
				<p className="font-display text-sm leading-snug font-semibold text-[#F4F4F0] transition-colors group-hover:text-[#FF4D24]">
					{agenda.title}
				</p>
				<p className="text-xs text-[#8E8E95]">
					{agenda.location} · {agenda.quota}
				</p>
			</div>

			<RiArrowRightUpLine
				className="mt-1 h-4 w-4 shrink-0 text-[#71717A] transition-colors group-hover:text-[#FF4D24]"
				aria-hidden="true"
			/>
		</button>
	);
}

interface NewsAgendaSectionProps {
	onSelectArticle: (article: NewsArticle) => void;
	onSelectAgenda: (agenda: AgendaItem) => void;
	onNavigateEvents?: () => void;
}

export function NewsAgendaSection({
	onSelectArticle,
	onSelectAgenda,
	onNavigateEvents
}: NewsAgendaSectionProps) {
	const [activeCategory, setActiveCategory] = useState<NewsCategory>('Semua');
	const [sharedId, setSharedId] = useState<string | null>(null);

	const visibleArticles = useMemo(
		() => filterByCategory(NEWS_ARTICLES, activeCategory, 'Semua'),
		[activeCategory]
	);

	const leadArticle = visibleArticles[0];
	const secondaryArticles = visibleArticles.slice(1);

	const handleShare = (article: NewsArticle) => {
		const shareUrl = `${window.location.origin}/berita/${article.id}`;
		if (navigator.clipboard && navigator.clipboard.writeText) {
			navigator.clipboard.writeText(shareUrl).catch(() => {});
		}
		setSharedId(article.id);
		window.setTimeout(() => {
			setSharedId((current) => (current === article.id ? null : current));
		}, 2200);
	};

	return (
		<section
			id="berita"
			aria-labelledby="berita-heading"
			className="scroll-mt-16 border-b border-white/10 bg-[#0B0B0C]"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="flex flex-col justify-between gap-8 border-b border-white/10 px-6 py-14 lg:flex-row lg:items-end lg:px-10 lg:py-20">
					<div className="max-w-xl space-y-4">
						<p className="font-mono text-xs text-[#8E8E95]">
							01. Berita, Siaran Pers &amp; Papan Informasi
						</p>
						<h2
							id="berita-heading"
							className="font-display text-[clamp(2rem,3.6vw,3.2rem)] leading-[1.02] font-bold tracking-[-0.03em] [text-wrap:balance] text-[#F4F4F0]"
						>
							Kabar resmi kebijakan, pelatihan, dan jadwal daerah.
						</h2>
					</div>

					<div className="flex flex-col items-start gap-3 lg:shrink-0 lg:items-end">
						<div
							role="group"
							aria-label="Saring berita dan informasi"
							className="inline-flex flex-wrap items-center gap-1 border border-white/10 bg-[#131316] p-1"
						>
							{NEWS_CATEGORIES.map((category) => {
								const isActive = activeCategory === category;
								return (
									<button
										key={category}
										type="button"
										aria-pressed={isActive}
										onClick={() => setActiveCategory(category)}
										className={`h-9 shrink-0 cursor-pointer px-3.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4D24] ${
											isActive
												? 'bg-[#F4F4F0] text-[#0B0B0C]'
												: 'text-[#8E8E95] hover:text-[#F4F4F0]'
										}`}
									>
										{category}
									</button>
								);
							})}
						</div>
						<p className="font-mono text-xs text-[#8E8E95] tabular-nums" data-testid="news-count">
							Menampilkan {visibleArticles.length} publikasi resmi PPID
						</p>
					</div>
				</div>

				<div className="grid grid-cols-1 lg:grid-cols-12">
					<div className="divide-y divide-white/10 border-b border-white/10 lg:col-span-8 lg:border-r lg:border-b-0">
						{leadArticle && (
							<article className="p-6 lg:p-10">
								<Reveal className="space-y-6">
									{leadArticle.image && (
										<div className="aspect-[16/9] w-full overflow-hidden border border-white/10 bg-[#131316]">
											<ResilientImage
												src={leadArticle.image}
												alt={leadArticle.imageAlt ?? leadArticle.title}
												title={leadArticle.title}
												className="h-full w-full"
												imgClassName="reveal-media"
											/>
										</div>
									)}

									<div className="space-y-4">
										<div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#8E8E95]">
											<span className="text-[#FF4D24]">{leadArticle.category}</span>
											<span aria-hidden="true">·</span>
											<span className="tabular-nums">{leadArticle.date}</span>
											<span aria-hidden="true">·</span>
											<span>{leadArticle.readTime}</span>
											<span aria-hidden="true">·</span>
											<span>Oleh {leadArticle.author}</span>
										</div>

										<h3 className="font-display text-[clamp(1.5rem,2.5vw,2.2rem)] leading-[1.1] font-bold tracking-[-0.025em] [text-wrap:balance] text-[#F4F4F0]">
											{leadArticle.title}
										</h3>

										<p className="max-w-2xl text-[15px] leading-relaxed text-[#8E8E95]">
											{leadArticle.excerpt}
										</p>
									</div>

									<div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
										<button
											type="button"
											onClick={() => onSelectArticle(leadArticle)}
											className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 bg-[#F4F4F0] px-4 text-xs font-semibold whitespace-nowrap text-[#0B0B0C] transition-colors hover:bg-[#FF4D24] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4D24]"
										>
											<span>Baca Siaran Pers</span>
											<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
										</button>

										<button
											type="button"
											onClick={() => handleShare(leadArticle)}
											className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3.5 text-xs font-medium whitespace-nowrap text-[#D4D4D8] transition-colors hover:border-white/40 hover:text-[#F4F4F0]"
										>
											{sharedId === leadArticle.id ? (
												<>
													<RiCheckLine className="h-3.5 w-3.5 text-[#FF4D24]" aria-hidden="true" />
													<span>Tautan Disalin</span>
												</>
											) : (
												<>
													<RiShareLine className="h-3.5 w-3.5" aria-hidden="true" />
													<span>Bagikan</span>
												</>
											)}
										</button>
									</div>
								</Reveal>
							</article>
						)}

						<div className="divide-y divide-white/10">
							{secondaryArticles.map((article) => (
								<SecondaryNewsRow key={article.id} article={article} onSelect={onSelectArticle} />
							))}
						</div>
					</div>

					<aside
						aria-label="Papan informasi dan agenda daerah"
						className="flex flex-col divide-y divide-white/10 bg-[#0E0E11] lg:col-span-4"
					>
						<div className="space-y-5 p-6 lg:p-8">
							<div className="space-y-1">
								<p className="font-mono text-xs text-[#FF4D24]">Papan Informasi</p>
								<h3 className="font-display text-xl font-bold tracking-[-0.02em] text-[#F4F4F0]">
									Jam Pelayanan Resmi
								</h3>
							</div>

							<dl className="divide-y divide-white/10 border-y border-white/10">
								{SERVICE_HOURS.map((item) => (
									<div
										key={item.label}
										className="flex items-baseline justify-between gap-4 py-3 text-xs"
									>
										<dt className="text-[#8E8E95]">{item.label}</dt>
										<dd className="text-right font-mono text-[#F4F4F0] tabular-nums">
											{item.value}
										</dd>
									</div>
								))}
							</dl>
						</div>

						<div className="flex-1 space-y-5 p-6 lg:p-8">
							<div className="space-y-1">
								<p className="font-mono text-xs text-[#8E8E95]">Agenda Terdekat · Januari 2027</p>
								<h3 className="font-display text-xl font-bold tracking-[-0.02em] text-[#F4F4F0]">
									Jadwal Pelatihan &amp; Forum Publik
								</h3>
							</div>

							<div className="divide-y divide-white/10 border-t border-white/10">
								{REGIONAL_AGENDA.map((agenda) => (
									<AgendaRow key={agenda.id} agenda={agenda} onSelect={onSelectAgenda} />
								))}
							</div>

							{onNavigateEvents && (
								<button
									type="button"
									onClick={onNavigateEvents}
									className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 border border-white/15 bg-[#0B0B0C] px-4 text-xs font-semibold text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
								>
									<span>Buka Semua Kalender &amp; Acara</span>
									<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
								</button>
							)}
						</div>
					</aside>
				</div>
			</div>
		</section>
	);
}
