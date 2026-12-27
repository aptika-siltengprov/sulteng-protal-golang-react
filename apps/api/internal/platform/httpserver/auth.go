package httpserver

import (
	"context"
	"errors"
	"time"

	"github.com/alexedwards/scs/v2"

	"gov-portal/api/internal/gen/openapi"
	platformauth "gov-portal/api/internal/platform/auth"
	platformsession "gov-portal/api/internal/platform/session"
)

type AuthOptions[T any] struct {
	SessionMgr       *scs.SessionManager
	Now              time.Time
	Lookup           func(ctx context.Context, staffID string, sessionVersion int) (T, error)
	IsUnauthorized   func(err error) bool
	IsPasswordChange func(err error) bool
	IsForbidden      func(err error) bool
	ForbiddenDetail  string
	Authorize        func(identity T) bool
}

func RequireAuth[T any](ctx context.Context, opts AuthOptions[T]) (T, *openapi.ProblemDetails, error) {
	var zero T
	identity, err := platformsession.Authenticate(ctx, opts.SessionMgr, opts.Now, func(ctx context.Context, staffID string, sessionVersion int) (T, error) {
		id, authErr := opts.Lookup(ctx, staffID, sessionVersion)
		if opts.IsUnauthorized != nil && opts.IsUnauthorized(authErr) {
			return zero, platformauth.ErrUnauthorized
		}
		return id, authErr
	})
	if err != nil {
		switch {
		case errors.Is(err, platformauth.ErrUnauthorized):
			p := UnauthorizedProblem()
			return zero, &p, nil
		case opts.IsPasswordChange != nil && opts.IsPasswordChange(err):
			p := PasswordChangeRequiredProblem()
			return zero, &p, nil
		case opts.IsForbidden != nil && opts.IsForbidden(err):
			p := ForbiddenProblem(opts.ForbiddenDetail)
			return zero, &p, nil
		default:
			return zero, nil, err
		}
	}
	if opts.Authorize != nil && !opts.Authorize(identity) {
		p := ForbiddenProblem(opts.ForbiddenDetail)
		return zero, &p, nil
	}
	return identity, nil, nil
}
