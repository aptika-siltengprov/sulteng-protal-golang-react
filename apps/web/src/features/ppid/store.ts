import { useSyncExternalStore } from 'react';
import {
	generateTicketCode,
	resolveNoWrongDoorUnit,
	type PpidRequestFormValues,
	type ServiceTicket
} from './model';
import { NO_WRONG_DOOR_CATEGORIES, SEED_TICKETS } from './model.mock';

const listeners = new Set<() => void>();
let tickets: ServiceTicket[] = [...SEED_TICKETS];

function emit(next: ServiceTicket[]) {
	tickets = next;
	for (const listener of listeners) {
		listener();
	}
}

function subscribe(listener: () => void): () => void {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}

function getSnapshot(): ServiceTicket[] {
	return tickets;
}

export function resetServiceTicketStore() {
	emit([...SEED_TICKETS]);
}

export function createServiceTicket(values: PpidRequestFormValues): ServiceTicket {
	const newCode = generateTicketCode(tickets.length);
	const isComplaint = values.requestType === 'Pengaduan Layanan Publik (SP4N)';
	const isObjection = values.requestType === 'Keberatan Informasi Publik';
	const routed = isComplaint
		? resolveNoWrongDoorUnit(NO_WRONG_DOOR_CATEGORIES, values.issueCategoryId)
		: null;

	const newTicket: ServiceTicket = {
		code: newCode,
		applicantName:
			isComplaint && values.isAnonymous
				? 'Pelapor Anonim (Terlindungi)'
				: values.fullName.trim() || 'Warga Sulawesi Tengah',
		requestType: values.requestType,
		submittedAt: '25 Des 2026 · Baru saja',
		status: isComplaint
			? 'Diterima · Disposisi No Wrong Door (Hari ke-0 dari 60)'
			: isObjection
				? 'Diterima · Menunggu Tinjauan Atasan PPID (Maks. 30 Hari)'
				: 'Diterima · Menunggu Verifikasi PPID (Hari ke-0 dari 10)',
		unit: routed ? routed.routedUnit : 'PPID Utama & Layanan Terpadu Provinsi Sulawesi Tengah',
		note: values.details.trim(),
		isAnonymous: isComplaint ? Boolean(values.isAnonymous) : false,
		isConfidential: isComplaint ? Boolean(values.isConfidential) : false,
		location: isComplaint ? values.location?.trim() : undefined,
		officerName: routed ? routed.officerName : 'Pejabat PPID Utama Provinsi Sulawesi Tengah',
		slaDeadline: routed
			? routed.slaLabel
			: isObjection
				? 'Keputusan Tertulis Maks. 30 Hari Kerja'
				: 'Tanggapan Maks. 10 Hari Kerja (UU No. 14/2008)'
	};

	emit([newTicket, ...tickets]);
	return newTicket;
}

export function useServiceTickets(): ServiceTicket[] {
	return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
