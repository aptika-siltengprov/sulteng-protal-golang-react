import { useMemo, useState } from 'react';
import type { PortalNavigateFn } from '@/components/portal';
import { computePublicEventCapacityStats, downloadPublicEventIcs } from '../model.public';
import type { PortalEvent } from '../queries';
import { EventDetailContent } from './event-detail-content';
import { EventDetailHero } from './event-detail-hero';
import { EventDetailNav, EventNotFound } from './event-detail-nav';
import { EventRegistrationAside } from './event-registration-aside';

export interface PortalEventDetailPageProps {
	slug: string;
	event: PortalEvent | null;
	allEvents: PortalEvent[];
	isNotFound: boolean;
	isLoading?: boolean;
	isError: boolean;
	onRetry?: () => void;
	onNavigate: PortalNavigateFn;
	onOpenEvent: (slug: string) => void;
	onOpenArticle: (slug: string) => void;
	organizerEmail?: string;
}

export function PortalEventDetailPage({
	slug,
	event,
	allEvents,
	isNotFound,
	isLoading = false,
	isError,
	onRetry,
	onNavigate,
	onOpenEvent,
	onOpenArticle,
	organizerEmail
}: PortalEventDetailPageProps) {
	const [copiedUrl, setCopiedUrl] = useState(false);
	const [icsDownloaded, setIcsDownloaded] = useState(false);

	const eventIndex = useMemo(
		() => (event ? allEvents.findIndex((ev) => ev.slug === event.slug) : -1),
		[allEvents, event]
	);

	const relatedEvents = useMemo(() => {
		if (!event) return allEvents.slice(0, 3);
		return allEvents.filter((ev) => ev.slug !== event.slug).slice(0, 3);
	}, [allEvents, event]);

	const prevEvent = eventIndex > 0 ? (allEvents[eventIndex - 1] ?? null) : null;
	const nextEvent =
		eventIndex >= 0 && eventIndex < allEvents.length - 1
			? (allEvents[eventIndex + 1] ?? null)
			: null;

	const handleCopyLink = () => {
		if (!event) return;
		const url = `${window.location.origin}/acara/${event.slug}`;
		if (navigator.clipboard && navigator.clipboard.writeText) {
			navigator.clipboard.writeText(url).catch(() => {});
		}
		setCopiedUrl(true);
		window.setTimeout(() => setCopiedUrl(false), 2200);
	};

	const handleDownloadIcs = () => {
		if (!event || event.status === 'cancelled') return;
		downloadPublicEventIcs(event, organizerEmail);
		setIcsDownloaded(true);
		window.setTimeout(() => setIcsDownloaded(false), 2400);
	};

	if (isError && !isNotFound) {
		return (
			<section
				data-testid="event-detail-error-state"
				className="bg-portal-bg border-b border-white/10"
			>
				<div className="mx-auto max-w-[1440px] px-6 py-20 lg:px-10 lg:py-28">
					<div className="bg-portal-surface max-w-2xl space-y-5 border border-white/10 p-8 sm:p-10">
						<p className="text-portal-accent font-mono text-xs">Terjadi Gangguan</p>
						<h1 className="font-display text-portal-fg text-2xl font-bold tracking-[-0.02em] sm:text-3xl">
							Gagal memuat detail acara.
						</h1>
						<p className="text-portal-muted text-sm leading-relaxed">
							Sistem tidak dapat terhubung ke layanan agenda daerah saat ini. Silakan coba beberapa
							saat lagi.
						</p>
						<div className="flex flex-wrap items-center gap-3 pt-2">
							{onRetry && (
								<button
									type="button"
									onClick={onRetry}
									className="bg-portal-accent text-portal-bg hover:bg-portal-accent-hover inline-flex h-10 cursor-pointer items-center px-5 text-xs font-semibold transition-colors"
								>
									<span>Coba Lagi</span>
								</button>
							)}
							<button
								type="button"
								onClick={() => onNavigate('/acara')}
								className="text-portal-fg inline-flex h-10 cursor-pointer items-center border border-white/15 px-4 text-xs font-medium transition-colors hover:border-white/40"
							>
								<span>Kembali ke Kalender Acara</span>
							</button>
						</div>
					</div>
				</div>
			</section>
		);
	}

	if (!isNotFound && !event && isLoading) {
		return (
			<section
				data-testid="event-detail-loading"
				aria-busy="true"
				className="bg-portal-bg border-b border-white/10"
			>
				<div className="mx-auto max-w-[1440px] space-y-6 px-6 py-16 lg:px-10 lg:py-24">
					<div className="bg-portal-surface h-4 w-48 animate-pulse border border-white/10" />
					<div className="bg-portal-surface h-12 max-w-2xl animate-pulse border border-white/10" />
					<p className="text-portal-muted font-mono text-xs">Memuat detail acara resmi...</p>
				</div>
			</section>
		);
	}

	if (isNotFound || !event) {
		return (
			<EventNotFound
				slug={slug}
				onNavigateEvents={() => onNavigate('/acara')}
				onNavigateHome={() => onNavigate('/')}
			/>
		);
	}

	const capacityStats = computePublicEventCapacityStats(event.capacity, event.registeredCount);

	return (
		<article className="bg-portal-bg" data-testid="event-detail-page" data-event-id={event.slug}>
			<EventDetailHero
				event={event}
				capacityStats={capacityStats}
				copiedUrl={copiedUrl}
				icsDownloaded={icsDownloaded}
				onNavigateHome={() => onNavigate('/')}
				onNavigateEvents={() => onNavigate('/acara')}
				onDownloadIcs={handleDownloadIcs}
				onCopyLink={handleCopyLink}
			/>

			<div className="border-b border-white/10">
				<div className="mx-auto max-w-[1440px]">
					<div className="grid grid-cols-1 lg:grid-cols-12">
						<EventDetailContent event={event} />
						<EventRegistrationAside
							event={event}
							capacityStats={capacityStats}
							relatedEvents={relatedEvents}
							onOpenArticle={onOpenArticle}
							onOpenEvent={onOpenEvent}
						/>
					</div>
				</div>
			</div>

			<EventDetailNav
				prevEvent={prevEvent}
				nextEvent={nextEvent}
				onOpenEvent={onOpenEvent}
				onNavigateEvents={() => onNavigate('/acara')}
			/>
		</article>
	);
}
