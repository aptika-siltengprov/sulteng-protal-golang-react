import { cn } from 'cn';

export interface RichTextViewerProps {
	html?: string | null;
	className?: string;
}

/**
 * Renders rich text HTML using the shared `.prose-content` styles.
 * Safe to inject raw HTML because the backend (`internal/platform/richtext`)
 * is the sanitization trust boundary and enforces a strict allowlist on write.
 */
export function RichTextViewer({ html, className }: RichTextViewerProps) {
	if (!html) return null;
	return (
		<div className={cn('prose-content', className)} dangerouslySetInnerHTML={{ __html: html }} />
	);
}
