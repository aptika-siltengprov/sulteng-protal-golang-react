import { createFileRoute } from '@tanstack/react-router';
import { healthQueryOptions } from '@/lib/api/client';
import { HomePage } from './-home-page';

export const Route = createFileRoute('/')({
	loader: async ({ context }) => {
		try {
			await context.queryClient.ensureQueryData(healthQueryOptions());
		} catch {
			// Render the unavailable state gracefully during SSR when the API is down.
		}
	},
	component: HomePage
});
