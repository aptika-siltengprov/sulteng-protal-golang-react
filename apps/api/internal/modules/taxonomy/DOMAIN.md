# Taxonomy module

## Purpose

Manages Categories for each content type and Tags shared across content types.

## Not responsible for

Assigning Categories and Tags to content (Articles and Events).

## What it can do

- Create, rename, archive, restore and delete Categories and Tags.
- List entries, look them up by slug and report usage counts.

## Policy rules

- Editors can create Tags while editing content. Other management actions require an administrator or operator.\
  Why: Editors need to label content without changing existing Tags for everyone.\
  Test: `TestTagAPI_CreateGetInlineEditorSlugNormalizationAndUniqueness`
- A Category cannot change content type.\
  Why: Switching types could leave Articles linked to an Event Category.\
  Test: `TestTaxonomyAPI_UpdateSlugStabilityImmutableContentTypeAndDeleteProtection`
- Reject deletion of Categories and Tags still in use, including on archived content.\
  Why: Restored content needs its original classifications.\
  Tests: `TestTaxonomyAPI_UpdateSlugStabilityImmutableContentTypeAndDeleteProtection`, `TestTagAPI_UpdateSlugStabilityConflictAndDeleteProtection`

## Connections

- Uses Staff for identity and Roles.
- Receives usage counts from Articles and Events and supplies both with Category and Tag lookups.
