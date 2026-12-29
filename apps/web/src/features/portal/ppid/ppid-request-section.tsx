import { useState, type FormEvent } from 'react';
import { lookupTicket, resolveNoWrongDoorUnit, type PpidRequestFormValues } from '../model';
import { NO_WRONG_DOOR_CATEGORIES } from '../model.civic-data';
import type { ServiceTicket } from '../model.types';
import { Reveal } from '../reveal';
import { PpidRequestForm } from './ppid-request-form';
import { PpidTicketTracker } from './ppid-ticket-tracker';

interface PpidRequestSectionProps {
	requestType: string;
	tickets: ServiceTicket[];
	onCreateTicket: (values: PpidRequestFormValues) => ServiceTicket;
}

export function PpidRequestSection({
	requestType,
	tickets,
	onCreateTicket
}: PpidRequestSectionProps) {
	const [activeOfficerCategoryId, setActiveOfficerCategoryId] = useState<string>(
		NO_WRONG_DOOR_CATEGORIES[0]!.id
	);
	const [ticketQuery, setTicketQuery] = useState('');
	const [trackedTicket, setTrackedTicket] = useState<ServiceTicket | null>(null);
	const [trackerSearched, setTrackerSearched] = useState(false);

	const routedOfficer = resolveNoWrongDoorUnit(activeOfficerCategoryId);

	const handleTrackTicket = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setTrackerSearched(true);
		setTrackedTicket(lookupTicket(tickets, ticketQuery));
	};

	return (
		<section
			id="permohonan"
			aria-labelledby="permohonan-heading"
			className="scroll-mt-16 border-b border-white/10 bg-[#0B0B0C]"
		>
			<div className="mx-auto grid max-w-[1440px] grid-cols-1 lg:grid-cols-12">
				<Reveal className="flex flex-col justify-between gap-10 border-b border-white/10 px-6 py-14 lg:col-span-5 lg:border-r lg:border-b-0 lg:px-10 lg:py-16">
					<div className="space-y-5">
						<p className="font-mono text-xs text-[#FF4D24]">
							01. SP4N-LAPOR! (No Wrong Door) &amp; Permohonan PPID
						</p>
						<h2
							id="permohonan-heading"
							className="font-display text-[clamp(2rem,3.4vw,3rem)] leading-[1.03] font-bold tracking-[-0.035em] [text-wrap:balance] text-[#F4F4F0]"
						>
							Laporkan masalah, ajukan informasi, atau lacak tiket Anda.
						</h2>

						<dl className="divide-y divide-white/10 border-y border-white/10 text-xs">
							<div className="py-3">
								<dt className="font-mono text-[11px] text-[#FF4D24]">
									Jaminan Tanpa Salah Pintu (SP4N-LAPOR!)
								</dt>
								<dd className="mt-1 leading-relaxed text-[#D4D4D8]">
									Anda tidak perlu menebak dinas. Disposisi maks. 3 hari kerja, penyelesaian maks.
									60 hari kerja, atau eskalasi otomatis ke Ombudsman RI.
								</dd>
							</div>
							<div className="py-3">
								<dt className="font-mono text-[11px] text-[#FF4D24]">
									Batas Waktu PPID &amp; Hak Keberatan (UU No. 14/2008)
								</dt>
								<dd className="mt-1 leading-relaxed text-[#D4D4D8]">
									Permohonan informasi dijawab maks. 10 hari kerja (Gratis Rp 0). Jika diabaikan,
									ditolak, atau dipungut biaya tak sah, ajukan Keberatan Informasi Publik.
								</dd>
							</div>
							<div className="py-3">
								<dt className="font-mono text-[11px] text-[#FF4D24]">
									Pejabat Pengelola Pengaduan (UU No. 25/2009)
								</dt>
								<dd className="mt-1 leading-relaxed text-[#A1A1AA]">
									{routedOfficer.officerName} · {routedOfficer.officerAddress}
								</dd>
							</div>
						</dl>
					</div>

					<PpidTicketTracker
						ticketQuery={ticketQuery}
						trackedTicket={trackedTicket}
						trackerSearched={trackerSearched}
						onQueryChange={(nextQuery) => {
							setTicketQuery(nextQuery);
							setTrackerSearched(false);
						}}
						onSubmit={handleTrackTicket}
					/>
				</Reveal>

				<div className="bg-[#111114] px-6 py-14 lg:col-span-7 lg:px-14 lg:py-16">
					<PpidRequestForm
						key={requestType}
						initialRequestType={requestType}
						onCreateTicket={onCreateTicket}
						onTicketSubmitted={(created) => setTicketQuery(created.code)}
						onTrackCreatedTicket={(created) => {
							setTicketQuery(created.code);
							setTrackedTicket(created);
							setTrackerSearched(true);
						}}
						onCategoryOfficerChange={setActiveOfficerCategoryId}
					/>
				</div>
			</div>
		</section>
	);
}
