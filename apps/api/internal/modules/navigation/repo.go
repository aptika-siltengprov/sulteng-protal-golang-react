package navigation

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"

	"github.com/jackc/pgx/v5"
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
	return mapRowToDomain(row)
}

func mapRowToDomain(row db.GetPortalNavigationRow) (PortalNavigation, error) {
	var cta NavCta
	if len(row.Cta) > 0 {
		if err := json.Unmarshal(row.Cta, &cta); err != nil {
			return PortalNavigation{}, fmt.Errorf("unmarshal cta: %w", err)
		}
	}

	menus := []NavMenuItem{}
	if len(row.Menus) > 0 {
		if err := json.Unmarshal(row.Menus, &menus); err != nil {
			return PortalNavigation{}, fmt.Errorf("unmarshal menus: %w", err)
		}
	}

	var actor *Actor
	if row.UpdatedBy.Valid && row.UpdatedByDisplayName.Valid {
		actor = &Actor{
			ID:          platformdb.UUIDString(row.UpdatedBy),
			DisplayName: row.UpdatedByDisplayName.String,
		}
	}

	return PortalNavigation{
		Variant:   NavVariantID(row.Variant),
		Cta:       cta,
		Menus:     menus,
		Version:   row.Version,
		UpdatedAt: row.UpdatedAt.Time.UTC(),
		UpdatedBy: actor,
	}, nil
}
