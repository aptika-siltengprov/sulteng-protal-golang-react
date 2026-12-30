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
				<p className="text-portal-accent font-mono text-xs">Lacak Status Tiket &amp; Disposisi</p>
				<p className="text-portal-muted text-xs">
					Coba contoh tiket:{' '}
					<button
						type="button"
						onClick={() => onQueryChange('REG-2026-0841')}
						className="text-portal-fg hover:text-portal-accent cursor-pointer font-mono underline decoration-white/30 underline-offset-4"
					>
						REG-2026-0841
					</button>{' '}
					atau{' '}
					<button
						type="button"
						onClick={() => onQueryChange('REG-2026-0819')}
						className="text-portal-fg hover:text-portal-accent cursor-pointer font-mono underline decoration-white/30 underline-offset-4"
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
					className="bg-portal-elevated text-portal-fg placeholder:text-portal-dim focus:border-portal-accent h-11 flex-1 border border-white/15 px-3.5 font-mono text-xs focus:outline-none"
				/>
				<button
					type="submit"
					className="bg-portal-elevated text-portal-fg hover:border-portal-accent hover:bg-portal-accent hover:text-portal-bg inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 border border-white/20 px-4 text-xs font-semibold whitespace-nowrap transition-colors"
				>
					<RiSearchLine className="h-3.5 w-3.5" aria-hidden="true" />
					<span>Cek Tiket</span>
				</button>
			</form>

			{trackerSearched && trackedTicket && (
				<div
					role="status"
					data-testid="ticket-tracker-result"
					className="bg-portal-elevated space-y-2 border border-white/15 p-4 text-xs"
				>
					<div className="flex flex-wrap items-center justify-between gap-2 font-mono">
						<span className="text-portal-accent">{trackedTicket.code}</span>
						<span className="text-portal-muted">{trackedTicket.submittedAt}</span>
					</div>
					<p className="font-display text-portal-fg text-sm font-semibold">
						{trackedTicket.status}
					</p>
					<p className="text-portal-fg-secondary">
						{trackedTicket.applicantName} · {trackedTicket.requestType}
					</p>
					<p className="text-portal-fg-muted font-mono text-[11px]">
						Unit Tujuan: {trackedTicket.unit}
						{trackedTicket.location ? ` · Lokasi: ${trackedTicket.location}` : ''}
					</p>
					{trackedTicket.isConfidential && (
						<p className="text-portal-accent inline-flex items-center gap-1.5 font-mono text-[11px]">
							<RiLockLine className="h-3 w-3" aria-hidden="true" />
							<span>Laporan Rahasia · Rincian hanya dapat dibaca petugas berwenang</span>
						</p>
					)}
					<p className="text-portal-muted leading-relaxed">
						{trackedTicket.isConfidential
							? 'Uraian terlindungi mode kerahasiaan (UU PDP & SP4N-LAPOR!).'
							: trackedTicket.note}
					</p>
				</div>
			)}

			{trackerSearched && !trackedTicket && (
				<div
					role="alert"
					className="bg-portal-elevated text-portal-accent-hover flex items-start gap-2 border border-white/15 p-4 text-xs"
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
