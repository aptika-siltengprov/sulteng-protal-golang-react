package settings

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"slices"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"gov-portal/api/internal/gen/db"
	platformdb "gov-portal/api/internal/platform/db"
)

type PostgresRepository struct {
	pool *pgxpool.Pool
	q    *db.Queries
}

func NewRepository(pool *pgxpool.Pool) *PostgresRepository {
	return &PostgresRepository{
		pool: pool,
		q:    db.New(pool),
	}
}

func (r *PostgresRepository) Get(ctx context.Context) (SiteSettings, error) {
	row, err := r.q.GetSiteSettings(ctx)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return SiteSettings{}, ErrNotFound
		}
		return SiteSettings{}, fmt.Errorf("get site settings: %w", err)
	}
	return mapRowToDomain(row)
}

func (r *PostgresRepository) Update(ctx context.Context, input UpdateInput, updatedBy string) (SiteSettings, error) {
	hotlinesJSON, err := json.Marshal(input.Hotlines)
	if err != nil {
		return SiteSettings{}, fmt.Errorf("marshal hotlines: %w", err)
	}
	socialLinks := input.SocialLinks
	if socialLinks == nil {
		socialLinks = []SocialLink{}
	}
	socialJSON, err := json.Marshal(socialLinks)
	if err != nil {
		return SiteSettings{}, fmt.Errorf("marshal social links: %w", err)
	}
	actorID, err := platformdb.ParseUUID(updatedBy)
	if err != nil {
		return SiteSettings{}, fmt.Errorf("parse actor id: %w", err)
	}

	_, err = r.q.UpdateSiteSettings(ctx, db.UpdateSiteSettingsParams{
		PortalName:        input.PortalName,
		PortalDomain:      input.PortalDomain,
		AgencyName:        input.AgencyName,
		PortalDescription: input.PortalDescription,
		CopyrightText:     input.CopyrightText,
		OfficeName:        input.OfficeName,
		OfficeAddress:     input.OfficeAddress,
		OfficePhone:       input.OfficePhone,
		OfficialEmail:     input.OfficialEmail,
		ServiceHoursLabel: platformdb.ToPgText(input.ServiceHoursLabel),
		HelpdeskWhatsapp:  platformdb.ToPgText(input.HelpdeskWhatsapp),
		OfficeMapsUrl:     platformdb.ToPgText(input.OfficeMapsURL),
		TrustNote:         input.TrustNote,
		StandardsNote:     input.StandardsNote,
		Hotlines:          hotlinesJSON,
		SocialLinks:       socialJSON,
		UpdatedBy:         actorID,
	})
	if err != nil {
		return SiteSettings{}, fmt.Errorf("update site settings: %w", err)
	}

	return r.Get(ctx)
}

func mapRowToDomain(row db.GetSiteSettingsRow) (SiteSettings, error) {
	hotlines := []EmergencyHotline{}
	if len(row.Hotlines) > 0 {
		if err := json.Unmarshal(row.Hotlines, &hotlines); err != nil {
			return SiteSettings{}, fmt.Errorf("unmarshal hotlines: %w", err)
		}
	}
	slices.SortStableFunc(hotlines, func(a, b EmergencyHotline) int {
		return int(a.SortOrder - b.SortOrder)
	})

	socialLinks := []SocialLink{}
	if len(row.SocialLinks) > 0 {
		if err := json.Unmarshal(row.SocialLinks, &socialLinks); err != nil {
			return SiteSettings{}, fmt.Errorf("unmarshal social links: %w", err)
		}
	}
	slices.SortStableFunc(socialLinks, func(a, b SocialLink) int {
		return int(a.SortOrder - b.SortOrder)
	})

	var actor *Actor
	if row.UpdatedBy.Valid && row.UpdatedByDisplayName.Valid {
		actor = &Actor{
			ID:          platformdb.UUIDString(row.UpdatedBy),
			DisplayName: row.UpdatedByDisplayName.String,
		}
	}

	return SiteSettings{
		PortalName:        row.PortalName,
		PortalDomain:      row.PortalDomain,
		AgencyName:        row.AgencyName,
		PortalDescription: row.PortalDescription,
		CopyrightText:     row.CopyrightText,
		OfficeName:        row.OfficeName,
		OfficeAddress:     row.OfficeAddress,
		OfficePhone:       row.OfficePhone,
		OfficialEmail:     row.OfficialEmail,
		ServiceHoursLabel: platformdb.FromPgText(row.ServiceHoursLabel),
		HelpdeskWhatsapp:  platformdb.FromPgText(row.HelpdeskWhatsapp),
		OfficeMapsURL:     platformdb.FromPgText(row.OfficeMapsUrl),
		TrustNote:         row.TrustNote,
		StandardsNote:     row.StandardsNote,
		Hotlines:          hotlines,
		SocialLinks:       socialLinks,
		UpdatedAt:         row.UpdatedAt.Time.UTC(),
		UpdatedBy:         actor,
	}, nil
}
