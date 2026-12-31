import {
	RiCheckboxCircleLine,
	RiCheckLine,
	RiExternalLinkLine,
	type RemixiconComponentType
} from '@remixicon/react';
import type { EventRundownItem, EventSpeaker, PortalEvent } from '../queries';

interface EventDetailContentProps {
	event: PortalEvent;
}

function RundownRow({ session }: { session: EventRundownItem }) {
	return (
		<li className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-12 sm:gap-4">
			<span className="text-portal-accent font-mono text-xs tabular-nums sm:col-span-4">
				{session.time}
			</span>
			<div className="space-y-1 sm:col-span-8">
				<p className="font-display text-portal-fg text-sm font-bold">{session.title}</p>
				{session.speaker && <p className="text-portal-fg-muted text-xs">{session.speaker}</p>}
				{session.note && <p className="text-portal-muted font-mono text-[11px]">{session.note}</p>}
			</div>
		</li>
	);
}

function SpeakerCard({ speaker }: { speaker: EventSpeaker }) {
	return (
		<div className="bg-portal-surface space-y-1 border border-white/10 p-5">
			<p className="font-display text-portal-fg text-base font-bold">{speaker.name}</p>
			<p className="text-portal-accent text-xs">{speaker.role}</p>
			<p className="text-portal-muted text-xs">{speaker.institution}</p>
		</div>
	);
}

function ChecklistItem({ icon: Icon, text }: { icon: RemixiconComponentType; text: string }) {
	return (
		<li className="flex items-start gap-2">
			<Icon className="text-portal-accent mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
			<span>{text}</span>
		</li>
	);
}

export function EventDetailContent({ event }: EventDetailContentProps) {
	const hasDescription = Boolean(event.description && event.description.trim() !== '');
	const hasOnlineUrl = Boolean(event.onlineUrl && event.onlineUrl.trim() !== '');
	const hasRundown = event.rundown.length > 0;
	const hasSpeakers = event.speakers.length > 0;
	const hasRequirements = event.requirements.length > 0;
	const hasBenefits = event.benefits.length > 0;

	return (
		<div className="space-y-12 border-b border-white/10 px-6 py-12 lg:col-span-7 lg:border-r lg:border-b-0 lg:px-10 lg:py-16">
			{(hasDescription || hasOnlineUrl) && (
				<section aria-labelledby="event-about-heading" className="space-y-4">
					<p className="text-portal-accent font-mono text-xs">Gambaran Umum Acara</p>
					<h2
						id="event-about-heading"
						className="font-display text-portal-fg text-2xl font-bold tracking-[-0.02em]"
					>
						Tentang kegiatan ini
					</h2>
					{hasDescription && (
						<div
							className="text-portal-fg-secondary [&_a]:text-portal-accent [&_strong]:text-portal-fg space-y-4 text-[15px] leading-relaxed [&_a]:underline [&_li]:ml-5 [&_ol]:list-decimal [&_ul]:list-disc"
							dangerouslySetInnerHTML={{ __html: event.description! }}
						/>
					)}
					{hasOnlineUrl && (
						<div className="bg-portal-surface text-portal-fg-secondary border border-white/10 p-4 text-xs">
							<p className="text-portal-accent font-mono text-[11px]">Akses Kanal Daring</p>
							<a
								href={event.onlineUrl!}
								target="_blank"
								rel="noopener noreferrer"
								className="text-portal-fg hover:text-portal-accent mt-1 inline-flex items-center gap-1.5 break-all underline transition-colors"
							>
								<span>{event.onlineUrl}</span>
								<RiExternalLinkLine className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
							</a>
						</div>
					)}
				</section>
			)}

			{hasRundown && (
				<section aria-labelledby="event-rundown-heading" className="space-y-4">
					<p className="text-portal-accent font-mono text-xs">Susunan Acara (Rundown)</p>
					<h2
						id="event-rundown-heading"
						className="font-display text-portal-fg text-2xl font-bold tracking-[-0.02em]"
					>
						Jadwal sesi &amp; agenda
					</h2>
					<ol className="divide-y divide-white/10 border-y border-white/10">
						{event.rundown.map((session) => (
							<RundownRow key={`${session.time}-${session.title}`} session={session} />
						))}
					</ol>
				</section>
			)}

			{hasSpeakers && (
				<section aria-labelledby="event-speakers-heading" className="space-y-4">
					<p className="text-portal-accent font-mono text-xs">Narasumber &amp; Fasilitator</p>
					<h2
						id="event-speakers-heading"
						className="font-display text-portal-fg text-2xl font-bold tracking-[-0.02em]"
					>
						Pembicara resmi
					</h2>
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						{event.speakers.map((speaker) => (
							<SpeakerCard key={speaker.name} speaker={speaker} />
						))}
					</div>
				</section>
			)}

			{(hasRequirements || hasBenefits) && (
				<div className="grid grid-cols-1 gap-8 border-t border-white/10 pt-8 sm:grid-cols-2">
					{hasRequirements && (
						<section className="space-y-3">
							<h3 className="text-portal-accent font-mono text-xs">Persyaratan Peserta</h3>
							<ul className="text-portal-fg-secondary space-y-2.5 text-xs leading-relaxed">
								{event.requirements.map((item) => (
									<ChecklistItem key={item} icon={RiCheckLine} text={item} />
								))}
							</ul>
						</section>
					)}
					{hasBenefits && (
						<section className="space-y-3">
							<h3 className="text-portal-accent font-mono text-xs">Manfaat &amp; Fasilitas</h3>
							<ul className="text-portal-fg-secondary space-y-2.5 text-xs leading-relaxed">
								{event.benefits.map((item) => (
									<ChecklistItem key={item} icon={RiCheckboxCircleLine} text={item} />
								))}
							</ul>
						</section>
					)}
				</div>
			)}
		</div>
	);
}
