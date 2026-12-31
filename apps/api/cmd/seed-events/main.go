package main

import (
	"context"
	"errors"
	"flag"
	"fmt"
	"html"
	"log/slog"
	"os"
	"strings"
	"time"

	"gov-portal/api/internal/modules/articles"
	"gov-portal/api/internal/modules/events"
	"gov-portal/api/internal/modules/taxonomy"
	"gov-portal/api/internal/platform/db"
	"gov-portal/api/internal/platform/richtext"
)

type seedConfig struct {
	databaseURL string
}

type seedSummary struct {
	eventsCreated     int
	eventsSkipped     int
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
	eventsRepo := events.NewRepository(pool)
	articlesRepo := articles.NewRepository(pool)

	summary, err := seedEvents(ctx, taxRepo, eventsRepo, articlesRepo, defaultEventSeeds())
	if err != nil {
		log.Error("failed to seed events", slog.String("error", err.Error()))
		os.Exit(1)
	}

	log.Info("seeded events",
		slog.Int("events_created", summary.eventsCreated),
		slog.Int("events_skipped", summary.eventsSkipped),
		slog.Int("categories_created", summary.categoriesCreated),
		slog.Int("tags_created", summary.tagsCreated),
	)
}

func seedEvents(
	ctx context.Context,
	taxRepo *taxonomy.Repository,
	eventsRepo *events.Repository,
	articlesRepo *articles.Repository,
	seeds []eventSeed,
) (seedSummary, error) {
	var summary seedSummary
	now := time.Now().UTC()

	for _, item := range seeds {
		if _, err := eventsRepo.GetBySlug(ctx, item.slug); err == nil {
			summary.eventsSkipped++
			continue
		} else if !errors.Is(err, events.ErrNotFound) {
			return summary, fmt.Errorf("check event %s: %w", item.slug, err)
		}

		catID, createdCat, err := ensureEventCategory(ctx, taxRepo, item.category)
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

		startsAt, err := time.Parse(time.RFC3339, item.isoStart)
		if err != nil {
			return summary, fmt.Errorf("parse isoStart for %s: %w", item.slug, err)
		}
		endsAt, err := time.Parse(time.RFC3339, item.isoEnd)
		if err != nil {
			return summary, fmt.Errorf("parse isoEnd for %s: %w", item.slug, err)
		}

		var relatedArticleID *string
		if item.relatedArticleSlug != "" {
			art, artErr := articlesRepo.GetPublicBySlug(ctx, item.relatedArticleSlug)
			if artErr == nil {
				relatedArticleID = &art.ID
			} else if !errors.Is(artErr, articles.ErrNotFound) {
				return summary, fmt.Errorf("lookup related article %s for %s: %w", item.relatedArticleSlug, item.slug, artErr)
			}
		}

		summaryText := item.summary
		rawHTML := paragraphsToHTML(item.description)
		descHTML, err := richtext.Sanitize(&rawHTML)
		if err != nil {
			return summary, fmt.Errorf("sanitize description for %s: %w", item.slug, err)
		}
		venueName := item.locationName
		venueAddr := item.address
		organizer := item.organizer
		coverURL := item.image
		imageAlt := item.imageAlt
		contactInfo := item.contactUnit + " · " + item.contactPhone
		feeLabel := item.feeLabel
		regency := item.regency
		capacity := item.capacity
		var onlineURL *string
		if item.onlineURL != "" {
			u := item.onlineURL
			onlineURL = &u
		}

		_, err = eventsRepo.Create(ctx, events.Event{
			Title:            item.title,
			Slug:             item.slug,
			Summary:          &summaryText,
			Description:      descHTML,
			StartsAt:         startsAt.UTC(),
			EndsAt:           timePtr(endsAt.UTC()),
			IsAllDay:         false,
			Timezone:         events.DefaultTimezone,
			AttendanceMode:   item.attendanceMode,
			VenueName:        &venueName,
			VenueAddress:     &venueAddr,
			OnlineUrl:        onlineURL,
			Organizer:        &organizer,
			CoverImageUrl:    &coverURL,
			ContactInfo:      &contactInfo,
			Featured:         item.featured,
			FeeLabel:         &feeLabel,
			Regency:          &regency,
			ImageAlt:         &imageAlt,
			Capacity:         &capacity,
			RegisteredCount:  item.registeredCount,
			Rundown:          item.rundown,
			Speakers:         item.speakers,
			Requirements:     item.requirements,
			Benefits:         item.benefits,
			RelatedArticleID: relatedArticleID,
			CategoryID:       &catID,
			Status:           events.StatusPublished,
			PublishedAt:      &now,
		}, tagIDs)
		if err != nil {
			return summary, fmt.Errorf("create event %s: %w", item.slug, err)
		}
		summary.eventsCreated++
	}

	return summary, nil
}

func ensureEventCategory(ctx context.Context, repo *taxonomy.Repository, name string) (string, bool, error) {
	slug := taxonomy.NormalizeSlug(name)
	cat, err := repo.Create(ctx, taxonomy.Category{
		ContentType: taxonomy.ContentTypeEvent,
		Name:        name,
		Slug:        slug,
	})
	if err == nil {
		return cat.ID, true, nil
	}
	if errors.Is(err, taxonomy.ErrSlugTaken) {
		existing, lookupErr := repo.GetByContentTypeAndSlug(ctx, taxonomy.ContentTypeEvent, slug)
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

func paragraphsToHTML(paragraphs []string) string {
	var b strings.Builder
	for _, p := range paragraphs {
		b.WriteString("<p>")
		b.WriteString(html.EscapeString(p))
		b.WriteString("</p>")
	}
	return b.String()
}

func strPtr(s string) *string {
	return &s
}

func timePtr(t time.Time) *time.Time {
	return &t
}

func parseConfig(args []string, getenv func(string) string) (seedConfig, error) {
	var cfg seedConfig
	fs := flag.NewFlagSet("seed-events", flag.ContinueOnError)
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
