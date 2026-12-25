import { z } from 'zod';

export const loginSchema = z.object({
	email: z
		.string()
		.trim()
		.min(1, 'Email is required.')
		.email('Please enter a valid email address.'),
	password: z.string().min(1, 'Password is required.'),
	stayLoggedIn: z.boolean().default(false)
});

export type LoginInput = z.infer<typeof loginSchema>;

export interface ProblemDetailsLike {
	detail?: string;
	title?: string;
}

export function extractProblemMessage(
	error: ProblemDetailsLike | undefined,
	fallback = 'Unable to sign in. Please try again.'
): string {
	return error?.detail?.trim() || error?.title?.trim() || fallback;
}

export function resolveSafeRedirect(raw?: string): string {
	const value = raw?.trim();
	if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) {
		return '/admin';
	}
	if (/^\/(?:login|change-password)(?:[/?#]|$)/.test(value)) {
		return '/admin';
	}
	return value;
}

export function isAdministrator(roles: readonly string[]): boolean {
	return roles.includes('administrator');
}

export function canManageTaxonomy(roles: readonly string[]): boolean {
	return roles.includes('administrator') || roles.includes('operator');
}

export function canManageEvents(roles: readonly string[]): boolean {
	return roles.includes('administrator') || roles.includes('editor');
}

export function canManageArticles(roles: readonly string[]): boolean {
	return roles.includes('administrator') || roles.includes('editor');
}
