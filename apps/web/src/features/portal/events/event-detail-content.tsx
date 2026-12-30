import { RiCheckboxCircleLine, RiCheckLine } from '@remixicon/react';
import type { PortalEvent } from '../model.events-data';

interface EventDetailContentProps {
	event: PortalEvent;
}

export function EventDetailContent({ event }: EventDetailContentProps) {
	return (
		<div className="space-y-12 border-b border-white/10 px-6 py-12 lg:col-span-7 lg:border-r lg:border-b-0 lg:px-10 lg:py-16">
			<section aria-labelledby="event-about-heading" className="space-y-4">
				<p className="text-portal-accent font-mono text-xs">01. Gambaran Umum Acara</p>
				<h2
					id="event-about-heading"
					className="font-display text-portal-fg text-2xl font-bold tracking-[-0.02em]"
				>
					Tentang kegiatan ini
				</h2>
				<div className="text-portal-fg-secondary space-y-4 text-[15px] leading-relaxed">
					{event.description.map((paragraph) => (
						<p key={paragraph.slice(0, 32)}>{paragraph}</p>
					))}
				</div>
				{event.onlineChannel && (
					<div className="bg-portal-surface text-portal-fg-secondary border border-white/10 p-4 text-xs">
						<p className="text-portal-accent font-mono text-[11px]">Akses Kanal Daring</p>
						<p className="mt-1">{event.onlineChannel}</p>
					</div>
				)}
			</section>

			<section aria-labelledby="event-rundown-heading" className="space-y-4">
				<p className="text-portal-accent font-mono text-xs">02. Susunan Acara (Rundown)</p>
				<h2
					id="event-rundown-heading"
					className="font-display text-portal-fg text-2xl font-bold tracking-[-0.02em]"
				>
					Jadwal sesi &amp; agenda
				</h2>
				<ol className="divide-y divide-white/10 border-y border-white/10">
					{event.rundown.map((session) => (
						<li
							key={`${session.time}-${session.title}`}
							className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-12 sm:gap-4"
						>
							<span className="text-portal-accent font-mono text-xs tabular-nums sm:col-span-4">
								{session.time}
							</span>
							<div className="space-y-1 sm:col-span-8">
								<p className="font-display text-portal-fg text-sm font-bold">{session.title}</p>
								{session.speaker && (
									<p className="text-portal-fg-muted text-xs">{session.speaker}</p>
								)}
								{session.note && (
									<p className="text-portal-muted font-mono text-[11px]">{session.note}</p>
								)}
							</div>
						</li>
					))}
				</ol>
			</section>

			{event.speakers.length > 0 && (
				<section aria-labelledby="event-speakers-heading" className="space-y-4">
					<p className="text-portal-accent font-mono text-xs">03. Narasumber &amp; Fasilitator</p>
					<h2
						id="event-speakers-heading"
						className="font-display text-portal-fg text-2xl font-bold tracking-[-0.02em]"
					>
						Pembicara resmi
					</h2>
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						{event.speakers.map((speaker) => (
							<div
								key={speaker.name}
								className="bg-portal-surface space-y-1 border border-white/10 p-5"
							>
								<p className="font-display text-portal-fg text-base font-bold">{speaker.name}</p>
								<p className="text-portal-accent text-xs">{speaker.role}</p>
								<p className="text-portal-muted text-xs">{speaker.institution}</p>
							</div>
						))}
					</div>
				</section>
			)}

			<div className="grid grid-cols-1 gap-8 border-t border-white/10 pt-8 sm:grid-cols-2">
				<section className="space-y-3">
					<h3 className="text-portal-accent font-mono text-xs">Persyaratan Peserta</h3>
					<ul className="text-portal-fg-secondary space-y-2.5 text-xs leading-relaxed">
						{event.requirements.map((item) => (
							<li key={item} className="flex items-start gap-2">
								<RiCheckLine
									className="text-portal-accent mt-0.5 h-3.5 w-3.5 shrink-0"
									aria-hidden="true"
								/>
								<span>{item}</span>
							</li>
						))}
					</ul>
				</section>
				<section className="space-y-3">
					<h3 className="text-portal-accent font-mono text-xs">Manfaat &amp; Fasilitas</h3>
					<ul className="text-portal-fg-secondary space-y-2.5 text-xs leading-relaxed">
						{event.benefits.map((item) => (
							<li key={item} className="flex items-start gap-2">
								<RiCheckboxCircleLine
									className="text-portal-accent mt-0.5 h-3.5 w-3.5 shrink-0"
									aria-hidden="true"
								/>
								<span>{item}</span>
							</li>
						))}
					</ul>
				</section>
			</div>
		</div>
	);
}
