import { useMemo, useState } from 'react';
import { computeEventCapacityStats, downloadEventIcs } from '../model.public';
import { PORTAL_EVENTS } from '../model.mock';
import type { PortalNavigateFn } from '@/components/portal';
import { registerForEvent, useEventRegistrations } from '../store';
import { EventDetailContent } from './event-detail-content';
import { EventDetailHero } from './event-detail-hero';
import { EventDetailNav, EventNotFound } from './event-detail-nav';
import { EventRegistrationAside } from './event-registration-aside';

export interface PortalEventDetailPageProps {
	slug: string;
	onNavigate: PortalNavigateFn;
	onOpenEvent: (eventId: string) => void;
	onOpenArticle: (articleId: string) => void;
	organizerEmail?: string;
}

export function PortalEventDetailPage({
	slug,
	onNavigate,
	onOpenEvent,
	onOpenArticle,
	organizerEmail
}: PortalEventDetailPageProps) {
	const eventRegistrations = useEventRegistrations();

	const [copiedUrl, setCopiedUrl] = useState(false);
	const [icsDownloaded, setIcsDownloaded] = useState(false);

	const events = PORTAL_EVENTS;

	const eventIndex = useMemo(
		() => events.findIndex((ev) => ev.id.toLowerCase() === slug.toLowerCase()),
		[events, slug]
	);
	const event = eventIndex >= 0 ? events[eventIndex] : null;

	const thisEventRegistrations = useMemo(
		() => (event ? eventRegistrations.filter((rec) => rec.eventId === event.id) : []),
		[eventRegistrations, event]
	);

	const latestConfirmation = thisEventRegistrations[0] ?? null;

	const relatedEvents = useMemo(() => {
		if (!event) return events.slice(0, 3);
		return events.filter((ev) => ev.id !== event.id).slice(0, 3);
	}, [events, event]);

	const prevEvent = eventIndex > 0 ? (events[eventIndex - 1] ?? null) : null;
	const nextEvent =
		eventIndex >= 0 && eventIndex < events.length - 1 ? (events[eventIndex + 1] ?? null) : null;

	const handleCopyLink = () => {
		if (!event) return;
		const url = `${window.location.origin}/acara/${event.id}`;
		if (navigator.clipboard && navigator.clipboard.writeText) {
			navigator.clipboard.writeText(url).catch(() => {});
		}
		setCopiedUrl(true);
		window.setTimeout(() => setCopiedUrl(false), 2200);
	};

	const handleDownloadIcs = () => {
		if (!event) return;
		downloadEventIcs(event, organizerEmail);
		setIcsDownloaded(true);
		window.setTimeout(() => setIcsDownloaded(false), 2400);
	};

	if (!event) {
		return (
			<EventNotFound
				slug={slug}
				onNavigateEvents={() => onNavigate('/acara')}
				onNavigateHome={() => onNavigate('/')}
			/>
		);
	}

	const capacityStats = computeEventCapacityStats(
		event.capacity,
		event.registeredCount + thisEventRegistrations.length
	);

	return (
		<article className="bg-portal-bg" data-testid="event-detail-page" data-event-id={event.id}>
			<EventDetailHero
				event={event}
				remaining={capacityStats.remaining}
				percentFilled={capacityStats.percentFilled}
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
							latestConfirmation={latestConfirmation}
							relatedEvents={relatedEvents}
							onRegister={registerForEvent}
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
