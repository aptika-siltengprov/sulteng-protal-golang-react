# Articles module

## Purpose

Manages Articles from draft through publication and archiving.

## Not responsible for

Managing Categories and Tags (Taxonomy) or Staff Member Roles (Staff).

## What it can do

- Create and edit Articles with structured content blocks, editorial metadata (`publishingUnit`, `coverImageAlt`, `featured`), and legacy rich-text `body`.
- Assign Categories and Tags, and publish or return to draft.
- Archive and restore Articles.
- List and display public Articles.

## Policy rules

- Only administrators and editors can manage Articles.\
  Why: Editorial access depends on Role, regardless of who wrote the Article.\
  Test: `TestArticlesRBAC`
- Draft Articles require a non-blank `title`, a valid `coverImageUrl` if provided (`http://`, `https://`, or safe `/uploads/` path), and structurally valid `blocks` JSON (12 supported block types: `text`, `quote`, `callout`, `list`, `image`, `image-grid`, `image-carousel`, `file`, `table`, `video`, `event`, `divider`).\
  Why: Authors must be able to save work-in-progress without filling every publishing field, while malformed block structures are rejected early.\
  Test: `TestValidateArticleDraftPermitsIncompleteFields`, `TestParseBlocksJSONRejectsInvalidStructure`, `TestBlockJSONRoundTripAllTwelveTypes`
- A Published Article must have `categoryId`, `publishingUnit`, and either at least one valid block or visible text in its legacy HTML `body` after sanitization, even after an edit.\
  Why: Readers should never open an empty or unattributed Article, and empty markup like `<p><br></p>` must not bypass validation.\
  Test: `TestArticlesLifecycleAndValidation`, `TestArticlesRichTextSanitization`, `TestValidateArticlePublishedRequirements`, `TestArticlesMetadataAndBlocks`
- Published blocks are validated per type: required payloads/fields, `https://` or safe `/uploads/` URLs for media/file/video assets, non-empty `alt`/`posterAlt`, unique non-empty table column keys, and valid event UUIDs.\
  Why: Prevents broken media, unsafe URL schemes, duplicate table columns, and dangling non-UUID event references on public pages.\
  Test: `TestValidateArticlePublishedRequirements`, `TestArticlesMetadataAndBlocks`
- Article bodies are limited to 256 KB raw UTF-8 bytes and sanitized server-side against a strict allowlist; empty markup normalizes to `null`.\
  Why: Protects public pages from XSS and keeps markup consistent with the editorial toolbar.\
  Test: `TestArticlesRichTextSanitization`
- Archiving hides an Article but preserves its status. Restore it before changing status.\
  Why: Restoring a Published Article makes it public again immediately.\
  Test: `TestArticlesLifecycleAndValidation`

## Connections

- Uses Staff for identity and Roles and Taxonomy for Categories and Tags.
- Provides Taxonomy with usage counts, including archived Articles.
