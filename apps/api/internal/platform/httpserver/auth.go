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

type AuthOptions struct {
	SessionMgr      *scs.SessionManager
	Authenticator   *platformauth.SessionAuthenticator
	Now             time.Time
	Authorize       func(identity platformauth.StaffIdentity) bool
	ForbiddenDetail string
}

func RequireAuth(ctx context.Context, opts AuthOptions) (platformauth.StaffIdentity, *openapi.ProblemDetails, error) {
	if opts.Authenticator == nil {
		return platformauth.StaffIdentity{}, nil, errors.New("session authenticator is required")
	}
	now := opts.Now
	if now.IsZero() {
		now = time.Now().UTC()
	}
	identity, err := platformsession.Authenticate(ctx, opts.SessionMgr, now, func(ctx context.Context, staffID string, sessionVersion int) (platformauth.StaffIdentity, error) {
		return opts.Authenticator.Authenticate(ctx, staffID, sessionVersion, now)
	})
	if err != nil {
		switch {
		case errors.Is(err, platformauth.ErrUnauthorized):
			p := UnauthorizedProblem()
			return platformauth.StaffIdentity{}, &p, nil
		case errors.Is(err, platformauth.ErrPasswordChangeRequired):
			p := PasswordChangeRequiredProblem()
			return platformauth.StaffIdentity{}, &p, nil
		default:
			return platformauth.StaffIdentity{}, nil, err
		}
	}
	if opts.Authorize != nil && !opts.Authorize(identity) {
		p := ForbiddenProblem(opts.ForbiddenDetail)
		return platformauth.StaffIdentity{}, &p, nil
	}
	return identity, nil, nil
}
