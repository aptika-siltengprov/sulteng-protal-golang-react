package session

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/alexedwards/scs/v2"

	platformauth "gov-portal/api/internal/platform/auth"
)

func Authenticate[T any](
	ctx context.Context,
	sessionMgr *scs.SessionManager,
	now time.Time,
	fn func(ctx context.Context, staffID string, sessionVersion int) (T, error),
) (T, bool, error) {
	var zero T
	rawID := sessionMgr.GetString(ctx, StaffMemberIDKey)
	if rawID == "" {
		return zero, false, platformauth.ErrUnauthorized
	}

	if sessionMgr.Exists(ctx, ExpiresAtKey) {
		expiresAt := sessionMgr.GetInt64(ctx, ExpiresAtKey)
		if now.UTC().Unix() > expiresAt {
			if err := sessionMgr.Destroy(ctx); err != nil {
				return zero, false, fmt.Errorf("destroy session: %w", err)
			}
			return zero, false, platformauth.ErrUnauthorized
		}
	}

	sessionVersion := sessionMgr.GetInt(ctx, VersionKey)
	result, err := fn(ctx, rawID, sessionVersion)
	if err != nil {
		if errors.Is(err, platformauth.ErrUnauthorized) {
			if destroyErr := sessionMgr.Destroy(ctx); destroyErr != nil {
				return zero, false, fmt.Errorf("destroy session: %w", destroyErr)
			}
			return zero, false, platformauth.ErrUnauthorized
		}
		return zero, false, err
	}
	return result, true, nil
}
