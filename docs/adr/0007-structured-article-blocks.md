# Structured JSONB blocks for Article bodies

**Article** bodies are stored as an ordered array of typed **Article Blocks** in a `blocks JSONB` column on `articles`, rather than extending TipTap sanitized HTML ([ADR-0006](0006-server-sanitized-html-rich-text.md)) with custom rich-text nodes or ProseMirror JSON. **Event** descriptions and legacy `articles.body` values remain governed by ADR-0006.

## Decision

- `articles` adds a `blocks JSONB` column storing a discriminated union of 12 **Article Block** types (`text`, `quote`, `callout`, `list`, `image`, `image-grid`, `image-carousel`, `file`, `table`, `video`, `event`, `divider`) that mirror the public portal's editorial renderer 1:1.
- `text` blocks store plain `paragraphs: string[]` so the public portal's typography (lead styling, drop cap, section numbering, outline extraction) renders identically without HTML parsing or custom ProseMirror serializers.
- `file` blocks reference real uploaded or external URLs (`downloadUrl`), and `event` blocks reference live **Event** UUIDs (`eventIds`), hydrated server-side on `GET /public/articles/{slug}` (excluding draft or archived events).
- `articles.body` remains nullable as a backward-compatible fallback when `blocks` is empty. **Draft Articles** may save incomplete blocks, while **Published Articles** enforce per-block domain validation on the backend.

## Considered Options

- **Extend ADR-0006 TipTap HTML with custom nodes and relax `bluemonday`**: Rejected because structured tables with CSV export, image grids/carousels with lightbox metadata, file attachment cards, video chapters, and live **Event** embeds do not map cleanly to a safe HTML allowlist and would couple public rendering to HTML parsing.
- **ProseMirror JSON storage**: Rejected because it ties both backend validation and the public portal renderer to ProseMirror's document schema while still requiring custom node schemas for every editorial component.
- **Drop `articles.body` immediately**: Rejected to preserve backward compatibility with existing articles and avoid destructive migration risk during Beta.

## Consequences

- OpenAPI (`api/openapi.yaml`), Go domain validation, and React admin/public types all share the 12-type **Article Block** contract.
- The admin editor uses a stacked **Article Block** builder with a live preview powered by the exact public renderer components, eliminating drift between admin editing and `/berita/$slug`.
- **Events** keep lightweight TipTap sanitized HTML (ADR-0006), so two content representations coexist intentionally by domain complexity.
