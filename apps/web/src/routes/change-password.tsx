import { createFileRoute, redirect, useNavigate } from '@tanstack/react-router';
import { z } from 'zod';
import {
	ForcedPasswordChangeForm,
	authKeys,
	isTempPasswordExpiredError,
	meQueryOptions,
	resolveSafeRedirect,
	type StaffMember
} from '@/features/auth';

const changePasswordSearchSchema = z.object({
	redirect: z.string().optional()
});

export const Route = createFileRoute('/change-password')({
	ssr: false,
	validateSearch: changePasswordSearchSchema,
	beforeLoad: async ({ context, search }) => {
		let staffMember: StaffMember | null;
		try {
			staffMember = await context.queryClient.fetchQuery(meQueryOptions(context.apiClient));
		} catch (error) {
			if (isTempPasswordExpiredError(error)) {
				context.queryClient.setQueryData(authKeys.me(), null);
				return { staffMember: null, tempPasswordExpired: true };
			}
			throw error;
		}
		if (!staffMember) {
			throw redirect({ to: '/login' });
		}
		if (!staffMember.mustChangePassword) {
			throw redirect({ href: resolveSafeRedirect(search.redirect) });
		}
		return { staffMember, tempPasswordExpired: false };
	},
	component: ChangePasswordPage
});

function ChangePasswordPage() {
	const { staffMember, tempPasswordExpired, apiClient } = Route.useRouteContext();
	const { redirect: rawRedirect } = Route.useSearch();
	const navigate = useNavigate();

	return (
		<main className="flex min-h-screen flex-col items-center justify-center px-6 py-12">
			<ForcedPasswordChangeForm
				staffMember={staffMember}
				expired={tempPasswordExpired}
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
