import { HeaderActions } from '@/components/common/app-shell/header-actions-context';
import { RiDatabase2Line, RiRefreshLine, RiServerLine, RiGitBranchLine } from '@remixicon/react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardAction, CardContent } from '@/components/ui/card';
import { healthQueryOptions, type apiClient } from '@/lib/api/client';

export function SystemStatus({ client }: { client?: typeof apiClient }) {
	const { data, isFetching, isError, refetch } = useQuery(healthQueryOptions(client));
	const fallback = isError ? 'Unavailable' : 'Checking…';
	const metrics = [
		{ title: 'API', value: data?.status, icon: RiServerLine },
		{ title: 'Database', value: data?.database, icon: RiDatabase2Line },
		{ title: 'API version', value: data?.version, icon: RiGitBranchLine }
	];
	return (
		<section id="status" className="grid gap-3">
			<h2 className="font-semibold">System status</h2>
			<HeaderActions>
				<Button
					aria-label="Refresh system status"
					disabled={isFetching}
					onClick={() => void refetch()}
				>
					<RiRefreshLine data-icon="inline-start" />
					{isFetching ? 'Refreshing…' : 'Refresh'}
				</Button>
			</HeaderActions>
			<div className="grid gap-4 sm:grid-cols-3" aria-live="polite">
				{metrics.map(({ title, value, icon: Icon }) => (
					<Card key={title}>
						<CardHeader>
							<CardTitle className="text-muted-foreground">{title}</CardTitle>
							<CardAction>
								<Icon className="text-muted-foreground size-5" />
							</CardAction>
						</CardHeader>
						<CardContent className="text-xl font-semibold break-all">
							{isError || !data ? fallback : (value ?? 'Unknown')}
						</CardContent>
					</Card>
				))}
			</div>
		</section>
	);
}
