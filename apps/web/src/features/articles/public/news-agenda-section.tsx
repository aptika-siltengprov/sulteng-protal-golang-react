import { RiArrowRightUpLine, RiCheckLine, RiCloseLine, RiShareLine } from '@remixicon/react';
import { useState } from 'react';
import { ResilientImage, Reveal } from '@/components/portal';
import { derivePublicEventPresentation, type PortalEvent } from '@/features/events';
import { SERVICE_HOURS } from '../model.mock';
import { derivePublicArticlePresentation, selectLeadArticle } from '../model.public';
import type { PortalArticle, PublicArticleCategory } from '../queries';

function NewsCategoryButton({
	label,
	slug,
	isActive,
	onSelect
}: {
	label: string;
	slug: string;
	isActive: boolean;
	onSelect: (categorySlug: string) => void;
}) {
	return (
		<button
			type="button"
			aria-pressed={isActive}
			onClick={() => onSelect(slug)}
			className={`focus-visible:outline-portal-accent h-9 shrink-0 cursor-pointer px-3.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 ${
				isActive ? 'bg-portal-fg text-portal-bg' : 'text-portal-muted hover:text-portal-fg'
			}`}
		>
			{label}
		</button>
	);
}

function ServiceHoursRow({ label, value }: { label: string; value: string }) {
	return (
		<div className="flex items-baseline justify-between gap-4 py-3 text-xs">
			<dt className="text-portal-muted">{label}</dt>
			<dd className="text-portal-fg text-right font-mono tabular-nums">{value}</dd>
		</div>
	);
}

function SecondaryNewsRow({
	article,
	onSelect
}: {
	article: PortalArticle;
	onSelect: (article: PortalArticle) => void;
}) {
	const meta = derivePublicArticlePresentation(article);
	return (
		<article className="group hover:bg-portal-surface-hover flex flex-col justify-between gap-5 px-6 py-7 transition-colors sm:flex-row sm:items-center lg:px-10">
			<div className="max-w-xl space-y-2.5">
				<div className="text-portal-muted flex flex-wrap items-center gap-2 font-mono text-xs">
					<span className="text-portal-accent">{meta.categoryLabel}</span>
					<span aria-hidden="true">·</span>
					<span className="tabular-nums">{meta.dateLabel}</span>
					<span aria-hidden="true">·</span>
					<span>{meta.readTimeLabel}</span>
					<span aria-hidden="true">·</span>
					<span>{meta.authorLabel}</span>
				</div>

				<h3 className="font-display text-portal-fg text-lg leading-snug font-bold tracking-[-0.02em] sm:text-xl">
					{article.title}
				</h3>

				{article.excerpt && (
					<p className="text-portal-muted text-sm leading-relaxed">{article.excerpt}</p>
				)}
			</div>

			<div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end">
				<button
					type="button"
					onClick={() => onSelect(article)}
					className="text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3.5 text-xs font-semibold whitespace-nowrap transition-colors"
				>
					<span>Baca Artikel</span>
					<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
				</button>
			</div>
		</article>
	);
}

function AgendaRow({ event, onSelect }: { event: PortalEvent; onSelect: (slug: string) => void }) {
	const { display, statusMetaLabel, locationLabel, isCancelled } =
		derivePublicEventPresentation(event);

	return (
		<button
			type="button"
			onClick={() => onSelect(event.slug)}
			className="group hover:text-portal-accent focus-visible:outline-portal-accent flex w-full cursor-pointer items-start gap-4 py-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-4"
		>
			<div className="bg-portal-bg flex w-12 shrink-0 flex-col items-center border border-white/15 py-2 font-mono">
				<span className="text-portal-fg text-base leading-none font-semibold tabular-nums">
					{display.dayNumber}
				</span>
				<span className="text-portal-accent mt-1 text-[10px]">{display.monthShort}</span>
			</div>

			<div className="min-w-0 flex-1 space-y-1">
				<p className="font-display text-portal-fg group-hover:text-portal-accent text-sm leading-snug font-semibold transition-colors">
					{event.title}
				</p>
				<p className="text-portal-muted text-xs">
					{locationLabel} ·{' '}
					<span className={isCancelled ? 'text-portal-danger' : undefined}>{statusMetaLabel}</span>
				</p>
			</div>

			<RiArrowRightUpLine
				className="text-portal-subtle group-hover:text-portal-accent mt-1 h-4 w-4 shrink-0 transition-colors"
				aria-hidden="true"
			/>
		</button>
	);
}

interface NewsAgendaSectionProps {
	articles: readonly PortalArticle[];
	categories: readonly PublicArticleCategory[];
	activeCategorySlug: string;
	activeTagSlug?: string;
	isArticlesError?: boolean;
	isArticlesLoading?: boolean;
	onRetryArticles?: () => void;
	onCategoryChange: (categorySlug: string) => void;
	onClearTag?: () => void;
	events: readonly PortalEvent[];
	isEventsError: boolean;
	isEventsLoading?: boolean;
	onRetryEvents?: () => void;
	onSelectArticle: (article: PortalArticle) => void;
	onSelectEvent: (slug: string) => void;
	onNavigateEvents?: () => void;
}

export function NewsAgendaSection({
	articles,
	categories,
	activeCategorySlug,
	activeTagSlug,
	isArticlesError = false,
	isArticlesLoading = false,
	onRetryArticles,
	onCategoryChange,
	onClearTag,
	events,
	isEventsError,
	isEventsLoading = false,
	onRetryEvents,
	onSelectArticle,
	onSelectEvent,
	onNavigateEvents
}: NewsAgendaSectionProps) {
	const [sharedId, setSharedId] = useState<string | null>(null);

	const activeCategories = categories.filter((category) => category.status === 'active');
	const leadArticle = selectLeadArticle(articles);
	const secondaryArticles = leadArticle
		? articles.filter((article) => article.id !== leadArticle.id)
		: [];
	const leadMeta = leadArticle ? derivePublicArticlePresentation(leadArticle) : null;

	const handleShare = (article: PortalArticle) => {
		const shareUrl = `${window.location.origin}/berita/${article.slug}`;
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
			className="bg-portal-bg scroll-mt-16 border-b border-white/10"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="flex flex-col justify-between gap-8 border-b border-white/10 px-6 py-14 lg:flex-row lg:items-end lg:px-10 lg:py-20">
					<div className="max-w-xl space-y-4">
						<p className="text-portal-muted font-mono text-xs">
							01. Berita, Siaran Pers &amp; Papan Informasi
						</p>
						<h2
							id="berita-heading"
							className="font-display text-portal-fg text-[clamp(2rem,3.6vw,3.2rem)] leading-[1.02] font-bold tracking-[-0.03em] [text-wrap:balance]"
						>
							Kabar resmi kebijakan, pelatihan, dan jadwal daerah.
						</h2>
					</div>

					<div className="flex flex-col items-start gap-3 lg:shrink-0 lg:items-end">
						<div
							role="group"
							aria-label="Saring berita dan informasi"
							className="bg-portal-elevated inline-flex flex-wrap items-center gap-1 border border-white/10 p-1"
						>
							<NewsCategoryButton
								label="Semua"
								slug=""
								isActive={activeCategorySlug === ''}
								onSelect={onCategoryChange}
							/>
							{activeCategories.map((category) => (
								<NewsCategoryButton
									key={category.id}
									label={category.name}
									slug={category.slug}
									isActive={activeCategorySlug === category.slug}
									onSelect={onCategoryChange}
								/>
							))}
						</div>
						<div className="flex flex-wrap items-center gap-3">
							{activeTagSlug && (
								<div
									data-testid="active-tag-filter"
									className="bg-portal-elevated text-portal-fg inline-flex items-center gap-2 border border-white/15 px-2.5 py-1 font-mono text-xs"
								>
									<span>Tag: #{activeTagSlug}</span>
									{onClearTag && (
										<button
											type="button"
											aria-label={`Hapus filter tag ${activeTagSlug}`}
											onClick={onClearTag}
											className="text-portal-muted hover:text-portal-accent inline-flex cursor-pointer items-center"
										>
											<RiCloseLine className="h-3.5 w-3.5" aria-hidden="true" />
										</button>
									)}
								</div>
							)}
							<p
								className="text-portal-muted font-mono text-xs tabular-nums"
								data-testid="news-count"
							>
								Menampilkan {articles.length} publikasi resmi PPID
							</p>
						</div>
					</div>
				</div>

				<div className="grid grid-cols-1 lg:grid-cols-12">
					<div className="divide-y divide-white/10 border-b border-white/10 lg:col-span-8 lg:border-r lg:border-b-0">
						{isArticlesError ? (
							<div data-testid="news-error-state" className="p-6 text-sm lg:p-10">
								<p className="text-portal-fg font-semibold">Gagal memuat daftar berita.</p>
								<p className="text-portal-muted mt-1 leading-relaxed">
									Layanan publikasi artikel sedang mengalami gangguan. Silakan coba beberapa saat
									lagi.
								</p>
								{onRetryArticles && (
									<button
										type="button"
										onClick={onRetryArticles}
										className="text-portal-fg hover:border-portal-accent hover:text-portal-accent mt-4 inline-flex h-9 cursor-pointer items-center border border-white/15 px-3.5 text-xs font-semibold transition-colors"
									>
										<span>Coba Lagi</span>
									</button>
								)}
							</div>
						) : isArticlesLoading ? (
							<div className="p-6 lg:p-10">
								<p className="text-portal-muted font-mono text-xs">Memuat publikasi resmi...</p>
							</div>
						) : !leadArticle || !leadMeta ? (
							<div data-testid="news-empty-state" className="p-6 text-sm lg:p-10">
								<p className="text-portal-fg font-semibold">
									Belum ada publikasi yang sesuai filter.
								</p>
								<p className="text-portal-muted mt-1 leading-relaxed">
									Coba pilih kategori lain atau hapus filter tag untuk melihat seluruh berita resmi.
								</p>
							</div>
						) : (
							<>
								<article data-testid="news-lead-article" className="p-6 lg:p-10">
									<Reveal className="space-y-6">
										{leadArticle.coverImageUrl && (
											<div className="bg-portal-elevated aspect-[16/9] w-full overflow-hidden border border-white/10">
												<ResilientImage
													src={leadArticle.coverImageUrl}
													alt={leadArticle.coverImageAlt ?? leadArticle.title}
													title={leadArticle.title}
													className="h-full w-full"
													imgClassName="reveal-media"
												/>
											</div>
										)}

										<div className="space-y-4">
											<div className="text-portal-muted flex flex-wrap items-center gap-2 font-mono text-xs">
												<span className="text-portal-accent">{leadMeta.categoryLabel}</span>
												<span aria-hidden="true">·</span>
												<span className="tabular-nums">{leadMeta.dateLabel}</span>
												<span aria-hidden="true">·</span>
												<span>{leadMeta.readTimeLabel}</span>
												<span aria-hidden="true">·</span>
												<span>Oleh {leadMeta.authorLabel}</span>
											</div>

											<h3 className="font-display text-portal-fg text-[clamp(1.5rem,2.5vw,2.2rem)] leading-[1.1] font-bold tracking-[-0.025em] [text-wrap:balance]">
												{leadArticle.title}
											</h3>

											{leadArticle.excerpt && (
												<p className="text-portal-muted max-w-2xl text-[15px] leading-relaxed">
													{leadArticle.excerpt}
												</p>
											)}
										</div>

										<div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
											<button
												type="button"
												onClick={() => onSelectArticle(leadArticle)}
												className="bg-portal-fg text-portal-bg hover:bg-portal-accent focus-visible:outline-portal-accent inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 px-4 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
											>
												<span>Baca Siaran Pers</span>
												<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
											</button>

											<button
												type="button"
												onClick={() => handleShare(leadArticle)}
												className="text-portal-fg-secondary hover:text-portal-fg inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3.5 text-xs font-medium whitespace-nowrap transition-colors hover:border-white/40"
											>
												{sharedId === leadArticle.id ? (
													<>
														<RiCheckLine
															className="text-portal-accent h-3.5 w-3.5"
															aria-hidden="true"
														/>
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

								{secondaryArticles.length > 0 && (
									<div className="divide-y divide-white/10">
										{secondaryArticles.map((article) => (
											<SecondaryNewsRow
												key={article.id}
												article={article}
												onSelect={onSelectArticle}
											/>
										))}
									</div>
								)}
							</>
						)}
					</div>

					<aside
						aria-label="Papan informasi dan agenda daerah"
						className="bg-portal-surface flex flex-col divide-y divide-white/10 lg:col-span-4"
					>
						<div className="space-y-5 p-6 lg:p-8">
							<div className="space-y-1">
								<p className="text-portal-accent font-mono text-xs">Papan Informasi</p>
								<h3 className="font-display text-portal-fg text-xl font-bold tracking-[-0.02em]">
									Jam Pelayanan Resmi
								</h3>
							</div>

							<dl className="divide-y divide-white/10 border-y border-white/10">
								{SERVICE_HOURS.map((item) => (
									<ServiceHoursRow key={item.label} label={item.label} value={item.value} />
								))}
							</dl>
						</div>

						<div className="flex-1 space-y-5 p-6 lg:p-8">
							<div className="space-y-1">
								<p className="text-portal-muted font-mono text-xs">Agenda Terdekat</p>
								<h3 className="font-display text-portal-fg text-xl font-bold tracking-[-0.02em]">
									Jadwal Pelatihan &amp; Forum Publik
								</h3>
							</div>

							{isEventsError ? (
								<div
									data-testid="news-agenda-error"
									className="border-t border-white/10 py-6 text-xs"
								>
									<p className="text-portal-fg font-semibold">Gagal memuat agenda daerah.</p>
									<p className="text-portal-muted mt-1 leading-relaxed">
										Layanan kalender acara sedang mengalami gangguan.
									</p>
									{onRetryEvents && (
										<button
											type="button"
											onClick={onRetryEvents}
											className="text-portal-fg hover:border-portal-accent hover:text-portal-accent mt-3 inline-flex h-8 cursor-pointer items-center border border-white/15 px-3 text-xs font-medium transition-colors"
										>
											<span>Coba Lagi</span>
										</button>
									)}
								</div>
							) : isEventsLoading ? (
								<div className="border-t border-white/10 py-6">
									<p className="text-portal-muted font-mono text-xs">Memuat agenda terdekat...</p>
								</div>
							) : events.length === 0 ? (
								<div
									data-testid="news-agenda-empty"
									className="border-t border-white/10 py-6 text-xs"
								>
									<p className="text-portal-fg font-semibold">Belum ada agenda mendatang.</p>
									<p className="text-portal-muted mt-1 leading-relaxed">
										Jadwal pelatihan dan forum publik resmi akan muncul di sini.
									</p>
								</div>
							) : (
								<div className="divide-y divide-white/10 border-t border-white/10">
									{events.map((event) => (
										<AgendaRow key={event.id} event={event} onSelect={onSelectEvent} />
									))}
								</div>
							)}

							{onNavigateEvents && (
								<button
									type="button"
									onClick={onNavigateEvents}
									className="bg-portal-bg text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 border border-white/15 px-4 text-xs font-semibold transition-colors"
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
