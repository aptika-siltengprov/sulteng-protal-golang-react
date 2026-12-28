export const RICH_TEXT_MAX_BYTES = 256 * 1024;

const utf8Encoder = new TextEncoder();

export function getUtf8ByteLength(value: string): number {
	return utf8Encoder.encode(value).byteLength;
}

const NAMED_WHITESPACE_ENTITIES: Record<string, string> = {
	nbsp: '\u00a0',
	ensp: '\u2002',
	emsp: '\u2003',
	thinsp: '\u2009',
	tab: '\t',
	newline: '\n'
};

function decodeHtmlEntities(text: string): string {
	return text.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi, (match, entity: string) => {
		const lower = entity.toLowerCase();
		if (lower.startsWith('#x')) {
			const code = Number.parseInt(lower.slice(2), 16);
			return Number.isNaN(code) ? match : String.fromCodePoint(code);
		}
		if (lower.startsWith('#')) {
			const code = Number.parseInt(lower.slice(1), 10);
			return Number.isNaN(code) ? match : String.fromCodePoint(code);
		}
		return NAMED_WHITESPACE_ENTITIES[lower] ?? match;
	});
}

const SKIPPED_ELEMENTS = [
	'script',
	'style',
	'iframe',
	'object',
	'embed',
	'noscript',
	'svg',
	'template'
];

const SKIPPED_ELEMENTS_PATTERN = new RegExp(
	`<(${SKIPPED_ELEMENTS.join('|')})\\b[\\s\\S]*?<\\/\\1>`,
	'gi'
);

function extractVisibleText(html: string): string {
	if (!html) return '';
	const stripped = html.replace(SKIPPED_ELEMENTS_PATTERN, ' ').replace(/<[^>]*>/g, ' ');
	return decodeHtmlEntities(stripped).replace(/\s+/g, ' ').trim();
}

export function hasVisibleText(html: string): boolean {
	return extractVisibleText(html).length > 0;
}
