import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { validateEventForm, type EventFormInput, type EventStatusValue } from '../model';
import {
	EventApiError,
	adjustEventRegisteredCountMutationOptions,
	archiveEventMutationOptions,
	createEventMutationOptions,
	eventKeys,
	restoreEventMutationOptions,
	toEventFormValues,
	toEventWritePayload,
	updateEventMutationOptions,
	type PortalEvent
} from '../queries';
import type { apiClient } from '@/lib/api/client';

interface UseEventFormOptions {
	initialEvent?: PortalEvent;
	client: typeof apiClient;
	onSaved: (event: PortalEvent) => void;
	onSessionExpired?: () => void;
}

export function useEventForm({
	initialEvent,
	client,
	onSaved,
	onSessionExpired
}: UseEventFormOptions) {
	const queryClient = useQueryClient();
	const isEdit = Boolean(initialEvent);
	const isArchived = Boolean(initialEvent?.archivedAt);
	const [values, setValues] = useState<EventFormInput>(() => toEventFormValues(initialEvent));
	const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
	const [serverError, setServerError] = useState<string | null>(null);

	const createMutation = useMutation(createEventMutationOptions(client));
	const updateMutation = useMutation(updateEventMutationOptions(client));
	const archiveMutation = useMutation(archiveEventMutationOptions(client));
	const restoreMutation = useMutation(restoreEventMutationOptions(client));
	const adjustRegisteredCountMutation = useMutation(
		adjustEventRegisteredCountMutationOptions(client)
	);
	const isSaving =
		createMutation.isPending ||
		updateMutation.isPending ||
		archiveMutation.isPending ||
		restoreMutation.isPending ||
		adjustRegisteredCountMutation.isPending;

	const serverCapacity = initialEvent?.capacity ?? null;
	const serverRegistered = initialEvent?.registeredCount ?? 0;
	const disableStepDecrement = !isEdit || isArchived || isSaving || serverRegistered <= 0;
	const disableStepIncrement =
		!isEdit ||
		isArchived ||
		isSaving ||
		(serverCapacity !== null && serverRegistered >= serverCapacity);

	function updateField<K extends keyof EventFormInput>(key: K, value: EventFormInput[K]) {
		setValues((prev) => ({ ...prev, [key]: value }));
		setFieldErrors((prev) => {
			if (!(key in prev)) return prev;
			const next = { ...prev };
			delete next[key];
			return next;
		});
	}

	function handleMutationError(error: unknown) {
		if (error instanceof EventApiError && error.status === 401) {
			onSessionExpired?.();
			return;
		}
		setServerError(error instanceof Error ? error.message : 'Unable to save event.');
	}

	function invalidateEvents() {
		void queryClient.invalidateQueries({ queryKey: eventKeys.all });
	}

	async function setLifecycleStatus(nextStatus: EventStatusValue) {
		if (!initialEvent) return;
		setServerError(null);
		setFieldErrors({});
		const validation = validateEventForm({ ...values, status: nextStatus });
		if (!validation.success) {
			setFieldErrors(validation.errors);
			return;
		}
		const { data } = validation;
		try {
			const saved = await updateMutation.mutateAsync({
				id: initialEvent.id,
				body: {
					...toEventWritePayload(data),
					slug: data.slug || undefined,
					status: nextStatus,
					cancellationReason:
						nextStatus === 'cancelled' ? data.cancellationReason || null : undefined
				}
			});
			setValues((prev) => ({ ...prev, status: saved.status }));
			invalidateEvents();
		} catch (error) {
			handleMutationError(error);
		}
	}

	async function toggleArchive() {
		if (!initialEvent) return;
		setServerError(null);
		try {
			if (isArchived) {
				await restoreMutation.mutateAsync(initialEvent.id);
			} else {
				await archiveMutation.mutateAsync(initialEvent.id);
			}
			invalidateEvents();
		} catch (error) {
			handleMutationError(error);
		}
	}

	async function adjustRegisteredCount(delta: number) {
		if (!initialEvent) return;
		setServerError(null);
		try {
			const updated = await adjustRegisteredCountMutation.mutateAsync({
				id: initialEvent.id,
				delta
			});
			queryClient.setQueryData(eventKeys.detail(initialEvent.id), updated);
			updateField('registeredCount', String(updated.registeredCount));
			invalidateEvents();
		} catch (error) {
			handleMutationError(error);
		}
	}

	async function submit(event: FormEvent): Promise<Record<string, string> | null> {
		event.preventDefault();
		setServerError(null);
		const validation = validateEventForm(values);
		if (!validation.success) {
			setFieldErrors(validation.errors);
			return validation.errors;
		}
		setFieldErrors({});
		const { data } = validation;
		const payload = toEventWritePayload(data);

		try {
			let saved: PortalEvent;
			if (initialEvent) {
				saved = await updateMutation.mutateAsync({
					id: initialEvent.id,
					body: {
						...payload,
						slug: data.slug || undefined,
						status: isArchived ? initialEvent.status : data.status,
						cancellationReason:
							data.status === 'cancelled' ? data.cancellationReason || null : undefined
					}
				});
			} else {
				saved = await createMutation.mutateAsync({
					...payload,
					slug: data.slug || null,
					cancellationReason: data.status === 'cancelled' ? data.cancellationReason || null : null
				});
			}
			invalidateEvents();
			onSaved(saved);
			return null;
		} catch (error) {
			handleMutationError(error);
			return null;
		}
	}

	return {
		values,
		fieldErrors,
		serverError,
		isEdit,
		isArchived,
		isSaving,
		disableStepDecrement,
		disableStepIncrement,
		updateField,
		setFieldErrors,
		setLifecycleStatus,
		toggleArchive,
		adjustRegisteredCount,
		submit
	};
}
