import { RiErrorWarningLine, RiLockLine, RiSearchLine } from '@remixicon/react';
import type { FormEvent } from 'react';
import type { ServiceTicket } from '../model.types';

interface PpidTicketTrackerProps {
	ticketQuery: string;
	trackedTicket: ServiceTicket | null;
	trackerSearched: boolean;
	onQueryChange: (query: string) => void;
	onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export function PpidTicketTracker({
	ticketQuery,
	trackedTicket,
	trackerSearched,
	onQueryChange,
	onSubmit
}: PpidTicketTrackerProps) {
	return (
		<div className="space-y-4 border-t border-white/10 pt-8">
			<div className="space-y-1">
				<p className="font-mono text-xs text-[#FF4D24]">Lacak Status Tiket &amp; Disposisi</p>
				<p className="text-xs text-[#8E8E95]">
					Coba contoh tiket:{' '}
					<button
						type="button"
						onClick={() => onQueryChange('REG-2026-0841')}
						className="cursor-pointer font-mono text-[#F4F4F0] underline decoration-white/30 underline-offset-4 hover:text-[#FF4D24]"
					>
						REG-2026-0841
					</button>{' '}
					atau{' '}
					<button
						type="button"
						onClick={() => onQueryChange('REG-2026-0819')}
						className="cursor-pointer font-mono text-[#F4F4F0] underline decoration-white/30 underline-offset-4 hover:text-[#FF4D24]"
					>
						REG-2026-0819
					</button>
				</p>
			</div>

			<form onSubmit={onSubmit} className="flex items-center gap-2">
				<label htmlFor="ticket-lookup-input" className="sr-only">
					Nomor tiket pengaduan atau permohonan PPID
				</label>
				<input
					id="ticket-lookup-input"
					type="text"
					value={ticketQuery}
					onChange={(event) => onQueryChange(event.target.value)}
					placeholder="REG-2026-0841"
					className="h-11 flex-1 border border-white/15 bg-[#131316] px-3.5 font-mono text-xs text-[#F4F4F0] placeholder:text-[#52525B] focus:border-[#FF4D24] focus:outline-none"
				/>
				<button
					type="submit"
					className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 border border-white/20 bg-[#131316] px-4 text-xs font-semibold whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:bg-[#FF4D24] hover:text-[#0B0B0C]"
				>
					<RiSearchLine className="h-3.5 w-3.5" aria-hidden="true" />
					<span>Cek Tiket</span>
				</button>
			</form>

			{trackerSearched && trackedTicket && (
				<div
					role="status"
					data-testid="ticket-tracker-result"
					className="space-y-2 border border-white/15 bg-[#131316] p-4 text-xs"
				>
					<div className="flex flex-wrap items-center justify-between gap-2 font-mono">
						<span className="text-[#FF4D24]">{trackedTicket.code}</span>
						<span className="text-[#8E8E95]">{trackedTicket.submittedAt}</span>
					</div>
					<p className="font-display text-sm font-semibold text-[#F4F4F0]">
						{trackedTicket.status}
					</p>
					<p className="text-[#D4D4D8]">
						{trackedTicket.applicantName} · {trackedTicket.requestType}
					</p>
					<p className="font-mono text-[11px] text-[#A1A1AA]">
						Unit Tujuan: {trackedTicket.unit}
						{trackedTicket.location ? ` · Lokasi: ${trackedTicket.location}` : ''}
					</p>
					{trackedTicket.isConfidential && (
						<p className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#FF4D24]">
							<RiLockLine className="h-3 w-3" aria-hidden="true" />
							<span>Laporan Rahasia · Rincian hanya dapat dibaca petugas berwenang</span>
						</p>
					)}
					<p className="leading-relaxed text-[#8E8E95]">
						{trackedTicket.isConfidential
							? 'Uraian terlindungi mode kerahasiaan (UU PDP & SP4N-LAPOR!).'
							: trackedTicket.note}
					</p>
				</div>
			)}

			{trackerSearched && !trackedTicket && (
				<div
					role="alert"
					className="flex items-start gap-2 border border-white/15 bg-[#131316] p-4 text-xs text-[#FF6B4A]"
				>
					<RiErrorWarningLine className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
					<span>
						Nomor registrasi &ldquo;{ticketQuery || '-'}&rdquo; tidak ditemukan. Periksa kembali
						format tiket Anda.
					</span>
				</div>
			)}
		</div>
	);
}
