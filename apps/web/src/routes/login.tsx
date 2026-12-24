import { createFileRoute, redirect, useNavigate } from '@tanstack/react-router';
import { z } from 'zod';
import {
	LoginForm,
	authKeys,
	isTempPasswordExpiredError,
	meQueryOptions,
	resolveSafeRedirect,
	type StaffMember
} from '@/features/auth';

const loginSearchSchema = z.object({
	redirect: z.string().optional()
});

export const Route = createFileRoute('/login')({
	ssr: false,
	validateSearch: loginSearchSchema,
	beforeLoad: async ({ context, search }) => {
		let staffMember: StaffMember | null;
		try {
			staffMember = await context.queryClient.fetchQuery(meQueryOptions(context.apiClient));
		} catch (error) {
			if (isTempPasswordExpiredError(error)) {
				context.queryClient.setQueryData(authKeys.me(), null);
				return;
			}
			throw error;
		}
		if (staffMember?.mustChangePassword) {
			throw redirect({
				to: '/change-password',
				search: { redirect: resolveSafeRedirect(search.redirect) }
			});
		}
		if (staffMember) {
			throw redirect({ href: resolveSafeRedirect(search.redirect) });
		}
	},
	component: LoginPage
});

function LoginPage() {
	const { apiClient } = Route.useRouteContext();
	const { redirect: rawRedirect } = Route.useSearch();
	const navigate = useNavigate();

	return (
		<main className="flex min-h-screen flex-col items-center justify-center px-6 py-12">
			<LoginForm
				client={apiClient}
				onSuccess={(staff) => {
					const target = resolveSafeRedirect(rawRedirect);
					if (staff.mustChangePassword) {
						void navigate({ to: '/change-password', search: { redirect: target } });
						return;
					}
					void navigate({ href: target });
				}}
			/>
		</main>
	);
}
