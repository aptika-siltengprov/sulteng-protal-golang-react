package main

import (
	"context"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/modules/taxonomy"
	"gov-portal/api/internal/platform/db/dbtest"
)

func mapGetenv(values map[string]string) func(string) string {
	return func(key string) string {
		return values[key]
	}
}

func TestParseConfig_DefaultsAndOverride(t *testing.T) {
	cfg, err := parseConfig(nil, mapGetenv(map[string]string{
		"DATABASE_URL": "  postgres://localhost/gov  ",
	}))
	require.NoError(t, err)
	assert.Equal(t, seedConfig{databaseURL: "postgres://localhost/gov"}, cfg)

	cfg, err = parseConfig([]string{"-database-url", "postgres://override/gov"}, mapGetenv(map[string]string{
		"DATABASE_URL": "postgres://env/gov",
	}))
	require.NoError(t, err)
	assert.Equal(t, seedConfig{databaseURL: "postgres://override/gov"}, cfg)
}

func TestParseConfig_UnknownFlagError(t *testing.T) {
	_, err := parseConfig([]string{"-unknown-flag"}, mapGetenv(nil))
	require.Error(t, err)
}

func TestValidate(t *testing.T) {
	assert.NoError(t, validate(seedConfig{databaseURL: "postgres://localhost/gov"}))

	err := validate(seedConfig{})
	require.Error(t, err)
	assert.Contains(t, err.Error(), "DATABASE_URL is required")
}

func TestDefaultTaxonomySeedsAreValidAndUnique(t *testing.T) {
	categories := defaultCategories()
	assert.NotEmpty(t, categories)

	seenCats := make(map[string]struct{}, len(categories))
	for _, c := range categories {
		assert.True(t, taxonomy.IsValidContentType(c.contentType), "invalid content type: %s", c.contentType)
		slug := taxonomy.NormalizeSlug(c.name)
		assert.NotEmpty(t, slug)
		key := c.contentType + "/" + slug
		_, exists := seenCats[key]
		assert.False(t, exists, "duplicate category seed: %s", key)
		seenCats[key] = struct{}{}
	}

	tags := defaultTags()
	assert.NotEmpty(t, tags)

	seenTags := make(map[string]struct{}, len(tags))
	for _, tag := range tags {
		slug := taxonomy.NormalizeSlug(tag.name)
		assert.NotEmpty(t, slug)
		_, exists := seenTags[slug]
		assert.False(t, exists, "duplicate tag seed: %s", slug)
		seenTags[slug] = struct{}{}
	}
}

func TestSeedTaxonomy_CreatesAndIsIdempotent(t *testing.T) {
	pool := dbtest.OpenPool(t)
	ctx := context.Background()

	tx, err := pool.Begin(ctx)
	require.NoError(t, err)
	defer func() { _ = tx.Rollback(ctx) }()

	repo := taxonomy.NewRepository(tx)
	categories := []categorySeed{
		{contentType: taxonomy.ContentTypeArticle, name: "Test Seed News", description: "Seed news description."},
		{contentType: taxonomy.ContentTypeEvent, name: "Test Seed Workshop", description: "Seed workshop description."},
	}
	tags := []tagSeed{
		{name: "Test Seed Education", description: "Seed education description."},
	}

	first, err := seedTaxonomy(ctx, repo, categories, tags)
	require.NoError(t, err)
	assert.Equal(t, seedSummary{
		categoriesCreated: 2,
		tagsCreated:       1,
	}, first)

	second, err := seedTaxonomy(ctx, repo, categories, tags)
	require.NoError(t, err)
	assert.Equal(t, seedSummary{
		categoriesSkipped: 2,
		tagsSkipped:       1,
	}, second)

	cat, err := repo.GetByContentTypeAndSlug(ctx, taxonomy.ContentTypeArticle, "test-seed-news")
	require.NoError(t, err)
	assert.Equal(t, "Test Seed News", cat.Name)
	require.NotNil(t, cat.Description)
	assert.Equal(t, "Seed news description.", *cat.Description)

	tag, err := repo.GetTagBySlug(ctx, "test-seed-education")
	require.NoError(t, err)
	assert.Equal(t, "Test Seed Education", tag.Name)
	require.NotNil(t, tag.Description)
	assert.Equal(t, "Seed education description.", *tag.Description)
}
