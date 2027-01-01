import { useMemo, useState } from 'react';
import { PortalPreviewPanel } from '@/components/common/portal-preview-panel';
import {
	DEFAULT_TIMEZONE,
	fromDateTimeLocalValue,
	normalizeEventRundown,
	normalizeEventSpeakers,
	normalizeEventStringList,
	parseNonNegativeInt,
	parseOptionalNonNegativeInt,
	type EventFormInput
} from '../model';
import { computePublicEventCapacityStats } from '../model.public';
import type { EventRelatedArticleRef, PortalEvent } from '../queries';
import { EventDetailContent } from '../public/event-detail-content';
import { EventDetailHero } from '../public/event-detail-hero';
import { EventRegistrationAside } from '../public/event-registration-aside';

export interface EventPreviewPanelProps {
	values: EventFormInput;
	categoryLabel?: string;
	tags?: PortalEvent['tags'];
	relatedArticle?: EventRelatedArticleRef | null;
	className?: string;
}

function toSafeIso(localValue: string, timezone: string): string | null {
	const trimmed = localValue.trim();
	if (!trimmed) return null;
	const iso = fromDateTimeLocalValue(trimmed, timezone);
	return Number.isNaN(Date.parse(iso)) ? null : iso;
}

export function EventPreviewPanel({
	values,
	categoryLabel,
	tags = [],
	relatedArticle = null,
	className
}: EventPreviewPanelProps) {
	const [copiedUrl, setCopiedUrl] = useState(false);
	const [icsDownloaded, setIcsDownloaded] = useState(false);

	const previewEvent = useMemo<PortalEvent>(() => {
		const timezone = values.timezone.trim() || DEFAULT_TIMEZONE;
		const startsAt = toSafeIso(values.startsAt, timezone) ?? new Date().toISOString();
		const endsAt = toSafeIso(values.endsAt, timezone);
		const parsedCapacity = parseOptionalNonNegativeInt(values.capacity);
		const parsedRegistered = parseNonNegativeInt(values.registeredCount);
		const nowIso = new Date().toISOString();

		return {
			id: 'preview',
			slug: values.slug.trim() || 'preview',
			title: values.title.trim() || 'Acara tanpa judul',
			summary: values.summary.trim() || null,
			description: values.description.trim() || null,
			startsAt,
			endsAt,
			isAllDay: values.isAllDay,
			timezone,
			attendanceMode: values.attendanceMode,
			venueName: values.venueName.trim() || null,
			venueAddress: values.venueAddress.trim() || null,
			onlineUrl: values.onlineUrl.trim() || null,
			organizer: values.organizer.trim() || null,
			coverImageUrl: values.coverImageUrl.trim() || null,
			imageAlt: values.imageAlt.trim() || null,
			contactInfo: values.contactInfo.trim() || null,
			registrationUrl: values.registrationUrl.trim() || null,
			featured: values.featured,
			feeLabel: values.feeLabel.trim() || null,
			regency: values.regency.trim() || null,
			capacity: parsedCapacity === 'invalid' ? null : parsedCapacity,
			registeredCount: parsedRegistered === 'invalid' ? 0 : parsedRegistered,
			rundown: normalizeEventRundown(values.rundown),
			speakers: normalizeEventSpeakers(values.speakers),
			requirements: normalizeEventStringList(values.requirements),
			benefits: normalizeEventStringList(values.benefits),
			relatedArticle,
			category: categoryLabel?.trim()
				? {
						id: values.categoryId || 'preview-category',
						name: categoryLabel.trim(),
						slug: values.categoryId || 'preview-category',
						status: 'active'
					}
				: undefined,
			tags,
			status: values.status,
			cancellationReason: values.cancellationReason.trim() || null,
			publishedAt: values.status === 'published' ? nowIso : null,
			archivedAt: null,
			createdAt: nowIso,
			updatedAt: nowIso
		};
	}, [categoryLabel, relatedArticle, tags, values]);

	const capacityStats = useMemo(
		() => computePublicEventCapacityStats(previewEvent.capacity, previewEvent.registeredCount),
		[previewEvent.capacity, previewEvent.registeredCount]
	);

	const handleCopyLink = () => {
		setCopiedUrl(true);
		window.setTimeout(() => setCopiedUrl(false), 1800);
	};

	const handleDownloadIcs = () => {
		if (previewEvent.status === 'cancelled') return;
		setIcsDownloaded(true);
		window.setTimeout(() => setIcsDownloaded(false), 1800);
	};

	return (
		<PortalPreviewPanel
			testId="event-preview-panel"
			expandedTitle="Expanded event preview"
			className={className}
		>
			<article>
				<EventDetailHero
					event={previewEvent}
					copiedUrl={copiedUrl}
					icsDownloaded={icsDownloaded}
					onNavigateHome={() => {}}
					onNavigateEvents={() => {}}
					onDownloadIcs={handleDownloadIcs}
					onCopyLink={handleCopyLink}
				/>

				<div className="border-b border-white/10">
					<div className="mx-auto max-w-[1440px]">
						<div className="grid grid-cols-1 lg:grid-cols-12">
							<EventDetailContent event={previewEvent} />
							<EventRegistrationAside
								event={previewEvent}
								capacityStats={capacityStats}
								relatedEvents={[]}
								onOpenArticle={() => {}}
								onOpenEvent={() => {}}
							/>
						</div>
					</div>
				</div>
			</article>
		</PortalPreviewPanel>
	);
}
