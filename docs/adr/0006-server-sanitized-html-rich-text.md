# Server-sanitized HTML for rich text content

Article bodies and Event descriptions were originally stored as server-sanitized HTML in their existing nullable `text` columns instead of ProseMirror JSON or dual JSON/HTML storage. **Article** bodies have since moved to structured `blocks JSONB` (see [ADR-0007](0007-structured-article-blocks.md)); this ADR continues to govern **Event** descriptions and legacy `articles.body` fallback values.

## Decision

- The frontend uses TipTap (`@tiptap/react`) with a constrained semantic toolbar (`h2`–`h4`, basic inline marks, lists, blockquote, horizontal rule, safe links, undo/redo) and SSR-safe initialization (`immediatelyRender: false`).
- The backend (`internal/platform/richtext`) is the single sanitization trust boundary. Before sanitization it enforces a 256 KB UTF-8 size cap per field. It then runs a strict `bluemonday` allowlist, strips disallowed tags (including `h1`, scripts, styles, iframes, images, tables) and unsafe attributes, restricts links to parseable `http`, `https`, and `mailto` schemes, enforces `rel="noopener noreferrer"` on all links, and adds `target="_blank"` only to external `http`/`https` links.
- Empty or whitespace-only markup (including lone breaks and non-breaking spaces) is normalized to `null` on write. Published Articles enforce their nonblank-body rule against visible text after sanitization.
- The reusable read-only `RichTextViewer` renders HTML directly because every persisted value passes through the backend allowlist. Both editor and viewer share token-based `.prose-content` styles without adding `@tailwindcss/typography`.

## Trade-offs

Storing sanitized HTML avoids schema migrations, keeps the OpenAPI contract as a nullable string, and lets future public pages render content directly without a JSON-to-HTML serializer or ProseMirror runtime. The trade-off is that structured custom node types (such as embedded media blocks) will require extending the allowlist or revisiting storage if introduced later.
