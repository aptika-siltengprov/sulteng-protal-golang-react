import { RiErrorWarningLine } from '@remixicon/react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

interface EventLookupErrorAlertProps {
	resourceLabel: string;
	message: string;
	status: number;
	onRetry: () => void;
}

export function EventLookupErrorAlert({
	resourceLabel,
	message,
	status,
	onRetry
}: EventLookupErrorAlertProps) {
	return (
		<Alert variant="destructive">
			<RiErrorWarningLine className="size-4" />
			<AlertTitle>
				{status === 403
					? `${resourceLabel} unavailable`
					: `Unable to load ${resourceLabel.toLowerCase()}`}
			</AlertTitle>
			<AlertDescription className="flex flex-wrap items-center justify-between gap-2">
				<span>{message}</span>
				{status !== 401 && status !== 403 ? (
					<Button variant="outline" size="sm" onClick={onRetry}>
						Retry
					</Button>
				) : null}
			</AlertDescription>
		</Alert>
	);
}
