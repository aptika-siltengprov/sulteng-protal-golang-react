package main

import (
	"context"
	"errors"
	"flag"
	"fmt"
	"log/slog"
	"os"
	"strings"
	"time"

	"gov-portal/api/internal/modules/articles"
	"gov-portal/api/internal/modules/events"
	"gov-portal/api/internal/modules/taxonomy"
	"gov-portal/api/internal/platform/db"
)

type seedConfig struct {
	databaseURL string
	update      bool
}

type seedSummary struct {
	articlesCreated   int
	articlesUpdated   int
	articlesSkipped   int
	categoriesCreated int
	tagsCreated       int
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

	taxRepo := taxonomy.NewRepository(pool)
	articlesRepo := articles.NewRepository(pool)
	eventsRepo := events.NewRepository(pool)

	eventIDs := loadPublicEventIDs(ctx, eventsRepo, log)

	summary, err := seedArticles(ctx, taxRepo, articlesRepo, defaultArticleSeeds(), eventIDs, cfg.update)
	if err != nil {
		log.Error("failed to seed articles", slog.String("error", err.Error()))
		os.Exit(1)
	}

	log.Info("seeded articles",
		slog.Int("articles_created", summary.articlesCreated),
		slog.Int("articles_updated", summary.articlesUpdated),
		slog.Int("articles_skipped", summary.articlesSkipped),
		slog.Int("categories_created", summary.categoriesCreated),
		slog.Int("tags_created", summary.tagsCreated),
		slog.Int("linked_events_available", len(eventIDs)),
	)
}

func loadPublicEventIDs(ctx context.Context, repo *events.Repository, log *slog.Logger) []string {
	list, _, err := repo.ListPublic(ctx, events.PublicListFilter{
		Timeframe: events.TimeframeAll,
		Page:      1,
		PageSize:  20,
	})
	if err != nil {
		log.Warn("could not load public events for event blocks", slog.String("error", err.Error()))
		return nil
	}
	ids := make([]string, 0, len(list))
	for _, ev := range list {
		ids = append(ids, ev.ID)
	}
	return ids
}

func seedArticles(
	ctx context.Context,
	taxRepo *taxonomy.Repository,
	articlesRepo *articles.Repository,
	seeds []articleSeed,
	eventIDs []string,
	updateExisting bool,
) (seedSummary, error) {
	var summary seedSummary

	for i, item := range seeds {
		blocks := buildArticleBlocks(i, item, eventIDs)

		existing, err := articlesRepo.GetPublicBySlug(ctx, item.slug)
		if err == nil {
			if !updateExisting {
				summary.articlesSkipped++
				continue
			}
			excerpt := item.excerpt
			coverURL := item.coverImageURL
			coverAlt := item.coverImageAlt
			unit := item.publishingUnit
			_, updErr := articlesRepo.Update(ctx, articles.UpdatePatch{
				ID:             existing.ID,
				Title:          articles.OptionalString{Set: true, Value: &item.title},
				Excerpt:        articles.OptionalString{Set: true, Value: &excerpt},
				CoverImageUrl:  articles.OptionalString{Set: true, Value: &coverURL},
				CoverImageAlt:  articles.OptionalString{Set: true, Value: &coverAlt},
				PublishingUnit: articles.OptionalString{Set: true, Value: &unit},
				Featured:       &item.featured,
				BlocksSet:      true,
				Blocks:         blocks,
			}, false, nil)
			if updErr != nil {
				return summary, fmt.Errorf("update article %s: %w", item.slug, updErr)
			}
			summary.articlesUpdated++
			continue
		} else if !errors.Is(err, articles.ErrNotFound) {
			return summary, fmt.Errorf("check article %s: %w", item.slug, err)
		}

		catID, createdCat, err := ensureArticleCategory(ctx, taxRepo, item.category)
		if err != nil {
			return summary, fmt.Errorf("ensure category %s: %w", item.category, err)
		}
		if createdCat {
			summary.categoriesCreated++
		}

		tagIDs := make([]string, 0, len(item.tags))
		for _, tagName := range item.tags {
			tagID, createdTag, err := ensureTag(ctx, taxRepo, tagName)
			if err != nil {
				return summary, fmt.Errorf("ensure tag %s: %w", tagName, err)
			}
			if createdTag {
				summary.tagsCreated++
			}
			tagIDs = append(tagIDs, tagID)
		}

		publishedAt, err := time.Parse(time.RFC3339, item.publishedAt)
		if err != nil {
			return summary, fmt.Errorf("parse publishedAt for %s: %w", item.slug, err)
		}
		pubUTC := publishedAt.UTC()

		excerpt := item.excerpt
		coverURL := item.coverImageURL
		coverAlt := item.coverImageAlt
		unit := item.publishingUnit

		_, err = articlesRepo.Create(ctx, articles.Article{
			Title:          item.title,
			Slug:           item.slug,
			Excerpt:        &excerpt,
			CoverImageUrl:  &coverURL,
			CoverImageAlt:  &coverAlt,
			PublishingUnit: &unit,
			Featured:       item.featured,
			Blocks:         blocks,
			CategoryID:     &catID,
			Status:         articles.StatusPublished,
			PublishedAt:    &pubUTC,
		}, tagIDs)
		if errors.Is(err, articles.ErrSlugTaken) {
			summary.articlesSkipped++
			continue
		}
		if err != nil {
			return summary, fmt.Errorf("create article %s: %w", item.slug, err)
		}
		summary.articlesCreated++
	}

	return summary, nil
}

func ensureArticleCategory(ctx context.Context, repo *taxonomy.Repository, name string) (string, bool, error) {
	slug := taxonomy.NormalizeSlug(name)
	cat, err := repo.Create(ctx, taxonomy.Category{
		ContentType: taxonomy.ContentTypeArticle,
		Name:        name,
		Slug:        slug,
	})
	if err == nil {
		return cat.ID, true, nil
	}
	if errors.Is(err, taxonomy.ErrSlugTaken) {
		existing, lookupErr := repo.GetByContentTypeAndSlug(ctx, taxonomy.ContentTypeArticle, slug)
		if lookupErr != nil {
			return "", false, lookupErr
		}
		return existing.ID, false, nil
	}
	return "", false, err
}

func ensureTag(ctx context.Context, repo *taxonomy.Repository, name string) (string, bool, error) {
	slug := taxonomy.NormalizeSlug(name)
	tag, err := repo.CreateTag(ctx, taxonomy.Tag{
		Name: name,
		Slug: slug,
	})
	if err == nil {
		return tag.ID, true, nil
	}
	if errors.Is(err, taxonomy.ErrTagSlugTaken) {
		existing, lookupErr := repo.GetTagBySlug(ctx, slug)
		if lookupErr != nil {
			return "", false, lookupErr
		}
		return existing.ID, false, nil
	}
	return "", false, err
}

func parseConfig(args []string, getenv func(string) string) (seedConfig, error) {
	var cfg seedConfig
	fs := flag.NewFlagSet("seed-articles", flag.ContinueOnError)
	fs.StringVar(&cfg.databaseURL, "database-url", getenv("DATABASE_URL"), "PostgreSQL connection URL (env: DATABASE_URL)")
	fs.BoolVar(&cfg.update, "update", false, "Update existing seeded articles with the latest rich block content")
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
