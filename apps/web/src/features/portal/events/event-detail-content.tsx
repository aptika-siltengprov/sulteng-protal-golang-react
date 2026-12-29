import { RiCheckboxCircleLine, RiCheckLine } from '@remixicon/react';
import type { PortalEvent } from '../model.events-data';

interface EventDetailContentProps {
	event: PortalEvent;
}

export function EventDetailContent({ event }: EventDetailContentProps) {
	return (
		<div className="space-y-12 border-b border-white/10 px-6 py-12 lg:col-span-7 lg:border-r lg:border-b-0 lg:px-10 lg:py-16">
			<section aria-labelledby="event-about-heading" className="space-y-4">
				<p className="font-mono text-xs text-[#FF4D24]">01. Gambaran Umum Acara</p>
				<h2
					id="event-about-heading"
					className="font-display text-2xl font-bold tracking-[-0.02em] text-[#F4F4F0]"
				>
					Tentang kegiatan ini
				</h2>
				<div className="space-y-4 text-[15px] leading-relaxed text-[#D4D4D8]">
					{event.description.map((paragraph) => (
						<p key={paragraph.slice(0, 32)}>{paragraph}</p>
					))}
				</div>
				{event.onlineChannel && (
					<div className="border border-white/10 bg-[#0E0E11] p-4 text-xs text-[#D4D4D8]">
						<p className="font-mono text-[11px] text-[#FF4D24]">Akses Kanal Daring</p>
						<p className="mt-1">{event.onlineChannel}</p>
					</div>
				)}
			</section>

			<section aria-labelledby="event-rundown-heading" className="space-y-4">
				<p className="font-mono text-xs text-[#FF4D24]">02. Susunan Acara (Rundown)</p>
				<h2
					id="event-rundown-heading"
					className="font-display text-2xl font-bold tracking-[-0.02em] text-[#F4F4F0]"
				>
					Jadwal sesi &amp; agenda
				</h2>
				<ol className="divide-y divide-white/10 border-y border-white/10">
					{event.rundown.map((session) => (
						<li
							key={`${session.time}-${session.title}`}
							className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-12 sm:gap-4"
						>
							<span className="font-mono text-xs text-[#FF4D24] tabular-nums sm:col-span-4">
								{session.time}
							</span>
							<div className="space-y-1 sm:col-span-8">
								<p className="font-display text-sm font-bold text-[#F4F4F0]">{session.title}</p>
								{session.speaker && <p className="text-xs text-[#A1A1AA]">{session.speaker}</p>}
								{session.note && (
									<p className="font-mono text-[11px] text-[#8E8E95]">{session.note}</p>
								)}
							</div>
						</li>
					))}
				</ol>
			</section>

			{event.speakers.length > 0 && (
				<section aria-labelledby="event-speakers-heading" className="space-y-4">
					<p className="font-mono text-xs text-[#FF4D24]">03. Narasumber &amp; Fasilitator</p>
					<h2
						id="event-speakers-heading"
						className="font-display text-2xl font-bold tracking-[-0.02em] text-[#F4F4F0]"
					>
						Pembicara resmi
					</h2>
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						{event.speakers.map((speaker) => (
							<div key={speaker.name} className="space-y-1 border border-white/10 bg-[#0E0E11] p-5">
								<p className="font-display text-base font-bold text-[#F4F4F0]">{speaker.name}</p>
								<p className="text-xs text-[#FF4D24]">{speaker.role}</p>
								<p className="text-xs text-[#8E8E95]">{speaker.institution}</p>
							</div>
						))}
					</div>
				</section>
			)}

			<div className="grid grid-cols-1 gap-8 border-t border-white/10 pt-8 sm:grid-cols-2">
				<section className="space-y-3">
					<h3 className="font-mono text-xs text-[#FF4D24]">Persyaratan Peserta</h3>
					<ul className="space-y-2.5 text-xs leading-relaxed text-[#D4D4D8]">
						{event.requirements.map((item) => (
							<li key={item} className="flex items-start gap-2">
								<RiCheckLine
									className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF4D24]"
									aria-hidden="true"
								/>
								<span>{item}</span>
							</li>
						))}
					</ul>
				</section>
				<section className="space-y-3">
					<h3 className="font-mono text-xs text-[#FF4D24]">Manfaat &amp; Fasilitas</h3>
					<ul className="space-y-2.5 text-xs leading-relaxed text-[#D4D4D8]">
						{event.benefits.map((item) => (
							<li key={item} className="flex items-start gap-2">
								<RiCheckboxCircleLine
									className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF4D24]"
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
