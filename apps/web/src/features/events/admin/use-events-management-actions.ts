import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback, useState } from 'react';
import type { apiClient as defaultApiClient } from '@/lib/api/client';
import {
	EventApiError,
	adjustEventRegisteredCountMutationOptions,
	archiveEventMutationOptions,
	eventKeys,
	restoreEventMutationOptions,
	updateEventMutationOptions,
	type PortalEvent
} from '../queries';

interface UseEventsManagementActionsOptions {
	client: typeof defaultApiClient;
	onSessionExpired?: () => void;
}

export function useEventsManagementActions({
	client,
	onSessionExpired
}: UseEventsManagementActionsOptions) {
	const queryClient = useQueryClient();
	const [actionError, setActionError] = useState<string | null>(null);
	const [adjustingEventIds, setAdjustingEventIds] = useState<ReadonlySet<string>>(() => new Set());

	const updateMutation = useMutation(updateEventMutationOptions(client));
	const archiveMutation = useMutation(archiveEventMutationOptions(client));
	const restoreMutation = useMutation(restoreEventMutationOptions(client));
	const adjustRegisteredCountMutation = useMutation(
		adjustEventRegisteredCountMutationOptions(client)
	);
	const { mutateAsync: updateEventAsync } = updateMutation;
	const { mutateAsync: archiveEventAsync } = archiveMutation;
	const { mutateAsync: restoreEventAsync } = restoreMutation;
	const { mutateAsync: adjustRegisteredCountAsync } = adjustRegisteredCountMutation;

	const handleError = useCallback(
		(error: unknown) => {
			if (error instanceof EventApiError && error.status === 401) {
				onSessionExpired?.();
				return;
			}
			setActionError(error instanceof Error ? error.message : 'Action failed.');
		},
		[onSessionExpired]
	);

	const invalidate = useCallback(() => {
		void queryClient.invalidateQueries({ queryKey: eventKeys.all });
	}, [queryClient]);

	const handleStatusChange = useCallback(
		async (event: PortalEvent, status: 'published' | 'draft' | 'cancelled', reason?: string) => {
			setActionError(null);
			try {
				await updateEventAsync({
					id: event.id,
					body: {
						status,
						...(status === 'cancelled' && reason !== undefined
							? { cancellationReason: reason || null }
							: {})
					}
				});
				invalidate();
				return true;
			} catch (error) {
				handleError(error);
				return false;
			}
		},
		[handleError, invalidate, updateEventAsync]
	);

	const handleArchive = useCallback(
		async (event: PortalEvent) => {
			setActionError(null);
			try {
				await archiveEventAsync(event.id);
				invalidate();
			} catch (error) {
				handleError(error);
			}
		},
		[archiveEventAsync, handleError, invalidate]
	);

	const handleRestore = useCallback(
		async (event: PortalEvent) => {
			setActionError(null);
			try {
				await restoreEventAsync(event.id);
				invalidate();
			} catch (error) {
				handleError(error);
			}
		},
		[handleError, invalidate, restoreEventAsync]
	);

	const handleAdjustRegisteredCount = useCallback(
		async (event: PortalEvent, delta: number) => {
			setActionError(null);
			setAdjustingEventIds((prev) => {
				const next = new Set(prev);
				next.add(event.id);
				return next;
			});
			try {
				await adjustRegisteredCountAsync({ id: event.id, delta });
				invalidate();
			} catch (error) {
				handleError(error);
			} finally {
				setAdjustingEventIds((prev) => {
					const next = new Set(prev);
					next.delete(event.id);
					return next;
				});
			}
		},
		[adjustRegisteredCountAsync, handleError, invalidate]
	);

	return {
		actionError,
		adjustingEventIds,
		isUpdating: updateMutation.isPending,
		handleStatusChange,
		handleArchive,
		handleRestore,
		handleAdjustRegisteredCount
	};
}
