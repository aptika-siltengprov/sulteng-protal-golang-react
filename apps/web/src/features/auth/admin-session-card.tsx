import { RiErrorWarningFill, RiLogoutBoxRLine } from '@remixicon/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
	Card,
	CardAction,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle
} from '@/components/ui/card';
import { apiClient as defaultApiClient } from '@/lib/api/client';
import { logoutMutationOptions, resetSessionCache, type StaffMember } from './queries';

export interface AdminSessionCardProps {
	staffMember: StaffMember;
	client?: typeof defaultApiClient;
	onSignedOut?: () => void;
}

export function AdminSessionCard({
	staffMember,
	client = defaultApiClient,
	onSignedOut
}: AdminSessionCardProps) {
	const queryClient = useQueryClient();

	const logoutMutation = useMutation({
		...logoutMutationOptions(client),
		onSuccess: async () => {
			await resetSessionCache(queryClient, null);
			onSignedOut?.();
		}
	});

	const logoutError = logoutMutation.error instanceof Error ? logoutMutation.error.message : null;

	return (
		<Card>
			<CardHeader>
				<CardTitle>{staffMember.displayName}</CardTitle>
				<CardDescription>{staffMember.email}</CardDescription>
				<CardAction>
					<Button
						type="button"
						variant="outline"
						size="sm"
						disabled={logoutMutation.isPending}
						onClick={() => logoutMutation.mutate()}
					>
						<RiLogoutBoxRLine data-icon="inline-start" />
						{logoutMutation.isPending ? 'Signing out...' : 'Sign out'}
					</Button>
				</CardAction>
			</CardHeader>
			<CardContent className="flex flex-col gap-2">
				{logoutError ? (
					<Alert variant="destructive">
						<RiErrorWarningFill />
						<AlertDescription className="flex flex-wrap items-center justify-between gap-2">
							<span>{logoutError}</span>
							<Button
								type="button"
								variant="outline"
								size="sm"
								disabled={logoutMutation.isPending}
								onClick={() => logoutMutation.mutate()}
							>
								Retry
							</Button>
						</AlertDescription>
					</Alert>
				) : null}
				<span className="text-muted-foreground text-xs">Assigned Roles</span>
				<div className="flex flex-wrap gap-1.5">
					{staffMember.roles.length > 0 ? (
						staffMember.roles.map((role) => (
							<Badge key={role} variant="secondary">
								{role}
							</Badge>
						))
					) : (
						<span className="text-muted-foreground text-xs">No roles assigned</span>
					)}
				</div>
			</CardContent>
		</Card>
	);
}
