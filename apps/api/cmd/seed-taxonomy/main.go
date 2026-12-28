package main

import (
	"context"
	"errors"
	"flag"
	"fmt"
	"log/slog"
	"os"
	"strings"

	"gov-portal/api/internal/modules/taxonomy"
	"gov-portal/api/internal/platform/db"
)

type seedConfig struct {
	databaseURL string
}

type categorySeed struct {
	contentType string
	name        string
	description string
}

type tagSeed struct {
	name        string
	description string
}

type seedSummary struct {
	categoriesCreated int
	categoriesSkipped int
	tagsCreated       int
	tagsSkipped       int
}

func defaultCategories() []categorySeed {
	return []categorySeed{
		{contentType: taxonomy.ContentTypeArticle, name: "News", description: "Official news and updates from the agency."},
		{contentType: taxonomy.ContentTypeArticle, name: "Announcement", description: "Public notices, schedules, and important announcements."},
		{contentType: taxonomy.ContentTypeArticle, name: "Policy", description: "Regulations, decrees, and public policy updates."},
		{contentType: taxonomy.ContentTypeArticle, name: "Public Service", description: "Information and guides on public services."},
		{contentType: taxonomy.ContentTypeArticle, name: "Press Release", description: "Official media statements and press releases."},
		{contentType: taxonomy.ContentTypeEvent, name: "Workshop", description: "Hands-on training and capacity-building workshops."},
		{contentType: taxonomy.ContentTypeEvent, name: "Briefing", description: "Public briefings and informational updates."},
		{contentType: taxonomy.ContentTypeEvent, name: "Seminar", description: "Conferences, discussions, and educational seminars."},
		{contentType: taxonomy.ContentTypeEvent, name: "Community Session", description: "Open forums and community engagement sessions."},
		{contentType: taxonomy.ContentTypeEvent, name: "Ceremony", description: "Official agency ceremonies and commemorations."},
	}
}

func defaultTags() []tagSeed {
	return []tagSeed{
		{name: "Education", description: "Content related to education and schools."},
		{name: "Health", description: "Public health programs and updates."},
		{name: "Infrastructure", description: "Public works, roads, and facility development."},
		{name: "Digital Services", description: "E-government and online public services."},
		{name: "Economy", description: "Local economic development and MSME support."},
		{name: "Environment", description: "Environmental protection and sustainability."},
		{name: "Transparency", description: "Open data, budgets, and governance reporting."},
		{name: "Youth", description: "Programs and news involving young citizens."},
	}
}

func main() {
	log := slog.New(slog.NewTextHandler(os.Stderr, nil))
	cfg, err := parseConfig(os.Args[1:], os.Getenv)
	if err != nil {
		log.Error("failed to parse seed flags", slog.String("error", err.Error()))
		os.Exit(1)
	}

	if err := validate(cfg); err != nil {
		log.Error("invalid seed configuration", slog.String("error", err.Error()))
		os.Exit(1)
	}

	ctx := context.Background()
	pool, err := db.NewPool(ctx, cfg.databaseURL)
	if err != nil {
		log.Error("failed to connect to database", slog.String("error", err.Error()))
		os.Exit(1)
	}
	defer pool.Close()

	repo := taxonomy.NewRepository(pool)
	summary, err := seedTaxonomy(ctx, repo, defaultCategories(), defaultTags())
	if err != nil {
		log.Error("failed to seed taxonomy", slog.String("error", err.Error()))
		os.Exit(1)
	}

	log.Info("seeded taxonomy",
		slog.Int("categories_created", summary.categoriesCreated),
		slog.Int("categories_skipped", summary.categoriesSkipped),
		slog.Int("tags_created", summary.tagsCreated),
		slog.Int("tags_skipped", summary.tagsSkipped),
	)
}

func seedTaxonomy(ctx context.Context, repo *taxonomy.Repository, categories []categorySeed, tags []tagSeed) (seedSummary, error) {
	var summary seedSummary

	for _, item := range categories {
		slug := taxonomy.NormalizeSlug(item.name)
		desc := item.description
		_, err := repo.Create(ctx, taxonomy.Category{
			ContentType: item.contentType,
			Name:        item.name,
			Slug:        slug,
			Description: &desc,
		})
		if err == nil {
			summary.categoriesCreated++
			continue
		}
		if errors.Is(err, taxonomy.ErrSlugTaken) {
			summary.categoriesSkipped++
			continue
		}
		return summary, fmt.Errorf("create category %s/%s: %w", item.contentType, slug, err)
	}

	for _, item := range tags {
		slug := taxonomy.NormalizeSlug(item.name)
		desc := item.description
		_, err := repo.CreateTag(ctx, taxonomy.Tag{
			Name:        item.name,
			Slug:        slug,
			Description: &desc,
		})
		if err == nil {
			summary.tagsCreated++
			continue
		}
		if errors.Is(err, taxonomy.ErrTagSlugTaken) {
			summary.tagsSkipped++
			continue
		}
		return summary, fmt.Errorf("create tag %s: %w", slug, err)
	}

	return summary, nil
}

func parseConfig(args []string, getenv func(string) string) (seedConfig, error) {
	var cfg seedConfig
	fs := flag.NewFlagSet("seed-taxonomy", flag.ContinueOnError)
	fs.StringVar(&cfg.databaseURL, "database-url", getenv("DATABASE_URL"), "PostgreSQL connection URL (env: DATABASE_URL)")
	if err := fs.Parse(args); err != nil {
		return seedConfig{}, err
	}
	cfg.databaseURL = strings.TrimSpace(cfg.databaseURL)
	return cfg, nil
}

func validate(cfg seedConfig) error {
	if cfg.databaseURL == "" {
		return fmt.Errorf("DATABASE_URL is required")
	}
	return nil
}
