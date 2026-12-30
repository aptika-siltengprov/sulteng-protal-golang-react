import { useSyncExternalStore } from 'react';
import type { PortalEvent } from './model.mock';
import {
	generateEventRegistrationCode,
	type EventRegistrationFormValues,
	type EventRegistrationRecord
} from './model.public';

const listeners = new Set<() => void>();
let registrations: EventRegistrationRecord[] = [];

function emit(next: EventRegistrationRecord[]) {
	registrations = next;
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

function getSnapshot(): EventRegistrationRecord[] {
	return registrations;
}

export function resetEventRegistrationStore() {
	emit([]);
}

export function registerForEvent(
	event: PortalEvent,
	values: EventRegistrationFormValues
): EventRegistrationRecord {
	const code = generateEventRegistrationCode(event.code, registrations.length);
	const record: EventRegistrationRecord = {
		code,
		eventId: event.id,
		eventTitle: event.title,
		fullName: values.fullName.trim(),
		email: values.email.trim(),
		phone: values.phone.trim(),
		regency: values.regency.trim(),
		organization: values.organization.trim() || 'Peserta Umum',
		attendanceMode: values.attendanceMode,
		submittedAt: '28 Des 2026 · Baru saja'
	};
	emit([record, ...registrations]);
	return record;
}

export function useEventRegistrations(): EventRegistrationRecord[] {
	return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
