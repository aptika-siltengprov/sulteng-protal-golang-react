import { createFileRoute, redirect, useNavigate } from '@tanstack/react-router';
import { z } from 'zod';
import { ForcedPasswordChangeForm, meQueryOptions, resolveSafeRedirect } from '@/features/auth';

const changePasswordSearchSchema = z.object({
	redirect: z.string().optional()
});

export const Route = createFileRoute('/change-password')({
	ssr: false,
	validateSearch: changePasswordSearchSchema,
	beforeLoad: async ({ context, search }) => {
		const staffMember = await context.queryClient.fetchQuery(meQueryOptions(context.apiClient));
		if (!staffMember) {
			throw redirect({ to: '/login' });
		}
		if (!staffMember.mustChangePassword) {
			throw redirect({ href: resolveSafeRedirect(search.redirect) });
		}
		return { staffMember };
	},
	component: ChangePasswordPage
});

function ChangePasswordPage() {
	const { staffMember, apiClient } = Route.useRouteContext();
	const { redirect: rawRedirect } = Route.useSearch();
	const navigate = useNavigate();

	return (
		<main className="flex min-h-screen flex-col items-center justify-center px-6 py-12">
			<ForcedPasswordChangeForm
				staffMember={staffMember}
				client={apiClient}
				onSuccess={() => {
					void navigate({ href: resolveSafeRedirect(rawRedirect) });
				}}
				onSignedOut={() => {
					void navigate({ to: '/login' });
				}}
				onSessionRevoked={() => {
					void navigate({ to: '/login' });
				}}
			/>
		</main>
	);
}
