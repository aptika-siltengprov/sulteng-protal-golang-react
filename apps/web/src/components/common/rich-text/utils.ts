export const RICH_TEXT_MAX_BYTES = 256 * 1024;

const utf8Encoder = new TextEncoder();

export function getUtf8ByteLength(value: string): number {
	return utf8Encoder.encode(value).byteLength;
}

export function extractVisibleText(html: string): string {
	if (!html) return '';
	return html
		.replace(/<script[\s\S]*?<\/script>/gi, ' ')
		.replace(/<style[\s\S]*?<\/style>/gi, ' ')
		.replace(/<[^>]*>/g, ' ')
		.replace(/&nbsp;|&#160;|&#x0*a0;/gi, ' ')
		.replace(/\u00a0/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
}

export function hasVisibleText(html: string): boolean {
	return extractVisibleText(html).length > 0;
}
