import type { EventFormInput } from '../model';

export type EventFormErrors = Partial<Record<keyof EventFormInput, string>>;
export type UpdateFieldFn = <K extends keyof EventFormInput>(
	key: K,
	value: EventFormInput[K]
) => void;
