import { format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { PortalEvent } from '../queries';

function formatAuditTimestamp(iso?: string | null): string {
	if (!iso) return '—';
	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) return iso;
	return format(date, 'MMM d, yyyy HH:mm');
}

interface EventAuditCardProps {
	event: PortalEvent;
}

export function EventAuditCard({ event }: EventAuditCardProps) {
	return (
		<Card>
			<CardHeader>
				<CardTitle>Audit attribution</CardTitle>
			</CardHeader>
			<CardContent className="grid gap-4 text-sm sm:grid-cols-2">
				<div>
					<div className="text-muted-foreground text-xs">Created by</div>
					<div className="font-mono text-xs">{event.createdBy ?? '—'}</div>
				</div>
				<div>
					<div className="text-muted-foreground text-xs">Created at</div>
					<div>{formatAuditTimestamp(event.createdAt)}</div>
				</div>
				<div>
					<div className="text-muted-foreground text-xs">Updated by</div>
					<div className="font-mono text-xs">{event.updatedBy ?? '—'}</div>
				</div>
				<div>
					<div className="text-muted-foreground text-xs">Updated at</div>
					<div>{formatAuditTimestamp(event.updatedAt)}</div>
				</div>
			</CardContent>
		</Card>
	);
}
