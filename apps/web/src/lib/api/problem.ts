export interface ProblemDetailsLike {
	detail?: string;
	title?: string;
}

export function extractProblemMessage(
	error: ProblemDetailsLike | undefined,
	fallback = 'Something went wrong. Please try again.'
): string {
	return error?.detail?.trim() || error?.title?.trim() || fallback;
}
