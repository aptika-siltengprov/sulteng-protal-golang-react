package navigation

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/jackc/pgx/v5/pgxpool"

	"gov-portal/api/internal/gen/db"
	platformdb "gov-portal/api/internal/platform/db"
)

type PostgresRepository struct {
	q *db.Queries
}

func NewRepository(pool *pgxpool.Pool) *PostgresRepository {
	return &PostgresRepository{
		q: db.New(pool),
	}
}

func (r *PostgresRepository) Get(ctx context.Context) (PortalNavigation, error) {
	row, err := r.q.GetPortalNavigation(ctx)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return PortalNavigation{}, ErrNotFound
		}
		return PortalNavigation{}, fmt.Errorf("get portal navigation: %w", err)
	}
	return mapFieldsToDomain(row.Variant, row.Cta, row.Menus, row.Version, row.UpdatedAt, row.UpdatedBy, row.UpdatedByDisplayName)
}

func (r *PostgresRepository) Update(ctx context.Context, input UpdateInput, updatedBy string) (PortalNavigation, error) {
	ctaJSON, err := json.Marshal(input.Cta)
	if err != nil {
		return PortalNavigation{}, fmt.Errorf("marshal cta: %w", err)
	}
	menus := input.Menus
	if menus == nil {
		menus = []NavMenuItem{}
	}
	menusJSON, err := json.Marshal(menus)
	if err != nil {
		return PortalNavigation{}, fmt.Errorf("marshal menus: %w", err)
	}
	actorID, err := platformdb.ParseUUID(updatedBy)
	if err != nil {
		return PortalNavigation{}, fmt.Errorf("parse actor id: %w", err)
	}

	row, err := r.q.UpdatePortalNavigation(ctx, db.UpdatePortalNavigationParams{
		Variant:   string(input.Variant),
		Cta:       ctaJSON,
		Menus:     menusJSON,
		UpdatedBy: actorID,
		Version:   input.Version,
	})
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return PortalNavigation{}, ErrConflict
		}
		return PortalNavigation{}, fmt.Errorf("update portal navigation: %w", err)
	}
	return mapFieldsToDomain(row.Variant, row.Cta, row.Menus, row.Version, row.UpdatedAt, row.UpdatedBy, row.UpdatedByDisplayName)
}

func mapFieldsToDomain(
	variant string,
	ctaRaw []byte,
	menusRaw []byte,
	version int32,
	updatedAt pgtype.Timestamptz,
	updatedBy pgtype.UUID,
	updatedByDisplayName pgtype.Text,
) (PortalNavigation, error) {
	var cta NavCta
	if len(ctaRaw) > 0 {
		if err := json.Unmarshal(ctaRaw, &cta); err != nil {
			return PortalNavigation{}, fmt.Errorf("unmarshal cta: %w", err)
		}
	}

	menus := []NavMenuItem{}
	if len(menusRaw) > 0 {
		if err := json.Unmarshal(menusRaw, &menus); err != nil {
			return PortalNavigation{}, fmt.Errorf("unmarshal menus: %w", err)
		}
	}

	var actor *Actor
	if updatedBy.Valid && updatedByDisplayName.Valid {
		actor = &Actor{
			ID:          platformdb.UUIDString(updatedBy),
			DisplayName: updatedByDisplayName.String,
		}
	}

	return PortalNavigation{
		Variant:   NavVariantID(variant),
		Cta:       cta,
		Menus:     menus,
		Version:   version,
		UpdatedAt: updatedAt.Time.UTC(),
		UpdatedBy: actor,
	}, nil
}
