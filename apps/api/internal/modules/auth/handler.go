package auth

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/alexedwards/scs/v2"
	openapi_types "github.com/oapi-codegen/runtime/types"

	"gov-portal/api/internal/gen/openapi"
	platformsession "gov-portal/api/internal/platform/session"
)

const (
	defaultSessionLifetime = 24 * time.Hour
	tempPasswordExpiredMsg = "Temporary password has expired. Ask an administrator to reset it."
)

type HandlerOption func(*Handler)

func WithSessionLifetime(d time.Duration) HandlerOption {
	return func(h *Handler) {
		if d > 0 {
			h.sessionLifetime = d
		}
	}
}

func WithClock(now func() time.Time) HandlerOption {
	return func(h *Handler) {
		if now != nil {
			h.now = now
		}
	}
}

func WithLoginRecorder(recorder LoginRecorder) HandlerOption {
	return func(h *Handler) {
		h.loginRecorder = recorder
	}
}

type Handler struct {
	service         *Service
	sessionMgr      *scs.SessionManager
	sessionLifetime time.Duration
	now             func() time.Time
	loginRecorder   LoginRecorder
}

func NewHandler(service *Service, sessionMgr *scs.SessionManager, opts ...HandlerOption) *Handler {
	h := &Handler{
		service:         service,
		sessionMgr:      sessionMgr,
		sessionLifetime: defaultSessionLifetime,
		now:             time.Now,
	}
	for _, opt := range opts {
		opt(h)
	}
	return h
}

func (h *Handler) PostAuthLogin(ctx context.Context, request openapi.PostAuthLoginRequestObject) (openapi.PostAuthLoginResponseObject, error) {
	if request.Body == nil {
		return loginValidationProblem("Request body is required."), nil
	}

	record, err := h.service.Login(ctx, request.Body.Email, request.Body.Password)
	if err != nil {
		var valErr ValidationError
		if errors.As(err, &valErr) {
			return loginValidationProblem(valErr.Detail), nil
		}
		if errors.Is(err, ErrTempPasswordExpired) {
			return openapi.PostAuthLogin401ApplicationProblemPlusJSONResponse(
				unauthorizedProblem("Temporary password has expired. Ask an administrator to reset it.", "/api/v1/auth/login"),
			), nil
		}
		if errors.Is(err, ErrInvalidCredentials) {
			return openapi.PostAuthLogin401ApplicationProblemPlusJSONResponse(
				unauthorizedProblem("Invalid email or password.", "/api/v1/auth/login"),
			), nil
		}
		return nil, err
	}

	resp, err := toStaffMemberResponse(record)
	if err != nil {
		return nil, err
	}

	now := h.now().UTC()
	if h.loginRecorder != nil {
		if err := h.loginRecorder.UpdateLastLogin(ctx, record.ID, now); err != nil {
			return nil, fmt.Errorf("record last login: %w", err)
		}
	}

	if err := h.sessionMgr.RenewToken(ctx); err != nil {
		return nil, fmt.Errorf("renew session token: %w", err)
	}
	stayLoggedIn := !record.MustChangePassword && request.Body.StayLoggedIn != nil && *request.Body.StayLoggedIn
	h.sessionMgr.RememberMe(ctx, stayLoggedIn)
	h.sessionMgr.Put(ctx, platformsession.StaffMemberIDKey, record.ID)
	if record.SessionVersion > 0 {
		h.sessionMgr.Put(ctx, platformsession.VersionKey, record.SessionVersion)
	} else {
		h.sessionMgr.Remove(ctx, platformsession.VersionKey)
	}
	if stayLoggedIn {
		h.sessionMgr.Remove(ctx, platformsession.ExpiresAtKey)
	} else {
		expiresAt := now.Add(h.sessionLifetime)
		if record.MustChangePassword && record.TempPasswordExpiresAt != nil && record.TempPasswordExpiresAt.Before(expiresAt) {
			expiresAt = *record.TempPasswordExpiresAt
		}
		h.sessionMgr.Put(ctx, platformsession.ExpiresAtKey, expiresAt.Unix())
	}

	return openapi.PostAuthLogin200JSONResponse(resp), nil
}

func (h *Handler) GetAuthMe(ctx context.Context, _ openapi.GetAuthMeRequestObject) (openapi.GetAuthMeResponseObject, error) {
	rawID := h.sessionMgr.GetString(ctx, platformsession.StaffMemberIDKey)
	if rawID == "" {
		return openapi.GetAuthMe401ApplicationProblemPlusJSONResponse(
			unauthorizedProblem("Authentication required.", "/api/v1/auth/me"),
		), nil
	}

	sessionExpired := h.sessionMgr.Exists(ctx, platformsession.ExpiresAtKey) &&
		h.now().UTC().Unix() > h.sessionMgr.GetInt64(ctx, platformsession.ExpiresAtKey)

	record, err := h.service.CurrentStaff(ctx, rawID)
	if err != nil {
		if errors.Is(err, ErrTempPasswordExpired) {
			problem, destroyErr := h.destroyAndProblem(ctx, tempPasswordExpiredMsg, "/api/v1/auth/me")
			if destroyErr != nil {
				return nil, destroyErr
			}
			return openapi.GetAuthMe401ApplicationProblemPlusJSONResponse(problem), nil
		}
		if errors.Is(err, ErrUnauthorized) {
			return h.destroyAndUnauthorized(ctx)
		}
		return nil, err
	}
	if sessionExpired {
		return h.destroyAndUnauthorized(ctx)
	}
	if record.SessionVersion > 0 && h.sessionMgr.GetInt(ctx, platformsession.VersionKey) != record.SessionVersion {
		return h.destroyAndUnauthorized(ctx)
	}

	resp, err := toStaffMemberResponse(record)
	if err != nil {
		return nil, err
	}

	return openapi.GetAuthMe200JSONResponse(resp), nil
}

func (h *Handler) PostAuthLogout(ctx context.Context, _ openapi.PostAuthLogoutRequestObject) (openapi.PostAuthLogoutResponseObject, error) {
	if err := h.sessionMgr.Destroy(ctx); err != nil {
		return nil, fmt.Errorf("destroy session: %w", err)
	}
	return openapi.PostAuthLogout204Response{}, nil
}

func (h *Handler) PostAuthChangePassword(ctx context.Context, request openapi.PostAuthChangePasswordRequestObject) (openapi.PostAuthChangePasswordResponseObject, error) {
	instance := "/api/v1/auth/change-password"
	rawID := h.sessionMgr.GetString(ctx, platformsession.StaffMemberIDKey)
	if rawID == "" {
		return openapi.PostAuthChangePassword401ApplicationProblemPlusJSONResponse(
			unauthorizedProblem("Authentication required.", instance),
		), nil
	}

	if h.sessionMgr.Exists(ctx, platformsession.ExpiresAtKey) {
		expiresAt := h.sessionMgr.GetInt64(ctx, platformsession.ExpiresAtKey)
		if h.now().UTC().Unix() > expiresAt {
			detail := "Authentication required."
			if _, err := h.service.CurrentStaff(ctx, rawID); errors.Is(err, ErrTempPasswordExpired) {
				detail = tempPasswordExpiredMsg
			} else if err != nil && !errors.Is(err, ErrUnauthorized) {
				return nil, err
			}
			problem, err := h.destroyAndProblem(ctx, detail, instance)
			if err != nil {
				return nil, err
			}
			return openapi.PostAuthChangePassword401ApplicationProblemPlusJSONResponse(problem), nil
		}
	}

	if request.Body == nil {
		return openapi.PostAuthChangePassword422ApplicationProblemPlusJSONResponse(
			validationProblem("Request body is required.", instance),
		), nil
	}

	currentPassword := ""
	if request.Body.CurrentPassword != nil {
		currentPassword = *request.Body.CurrentPassword
	}
	sessionVersion := h.sessionMgr.GetInt(ctx, platformsession.VersionKey)
	updated, err := h.service.ChangePassword(ctx, rawID, sessionVersion, currentPassword, request.Body.NewPassword)
	if err != nil {
		if errors.Is(err, ErrTempPasswordExpired) {
			problem, destroyErr := h.destroyAndProblem(ctx, tempPasswordExpiredMsg, instance)
			if destroyErr != nil {
				return nil, destroyErr
			}
			return openapi.PostAuthChangePassword401ApplicationProblemPlusJSONResponse(problem), nil
		}
		if errors.Is(err, ErrUnauthorized) {
			problem, destroyErr := h.destroyAndProblem(ctx, "Authentication required.", instance)
			if destroyErr != nil {
				return nil, destroyErr
			}
			return openapi.PostAuthChangePassword401ApplicationProblemPlusJSONResponse(problem), nil
		}
		var valErr ValidationError
		if errors.As(err, &valErr) {
			return openapi.PostAuthChangePassword422ApplicationProblemPlusJSONResponse(
				validationProblem(valErr.Detail, instance),
			), nil
		}
		if errors.Is(err, ErrPasswordReuse) || errors.Is(err, ErrInvalidCurrentPassword) {
			return openapi.PostAuthChangePassword422ApplicationProblemPlusJSONResponse(
				validationProblem(err.Error(), instance),
			), nil
		}
		return nil, err
	}

	// Rotate the session token on credential change while keeping the current session alive.
	if err := h.sessionMgr.RenewToken(ctx); err != nil {
		return nil, fmt.Errorf("renew session token: %w", err)
	}
	if updated.SessionVersion > 0 {
		h.sessionMgr.Put(ctx, platformsession.VersionKey, updated.SessionVersion)
	}
	if h.sessionMgr.Exists(ctx, platformsession.ExpiresAtKey) {
		h.sessionMgr.Put(ctx, platformsession.ExpiresAtKey, h.now().UTC().Add(h.sessionLifetime).Unix())
	}

	resp, err := toStaffMemberResponse(updated)
	if err != nil {
		return nil, err
	}
	return openapi.PostAuthChangePassword200JSONResponse(resp), nil
}

func (h *Handler) destroyAndProblem(ctx context.Context, detail, instance string) (openapi.ProblemDetails, error) {
	if err := h.sessionMgr.Destroy(ctx); err != nil {
		return openapi.ProblemDetails{}, fmt.Errorf("destroy session: %w", err)
	}
	return unauthorizedProblem(detail, instance), nil
}

func (h *Handler) destroyAndUnauthorized(ctx context.Context) (openapi.GetAuthMeResponseObject, error) {
	problem, err := h.destroyAndProblem(ctx, "Authentication required.", "/api/v1/auth/me")
	if err != nil {
		return nil, err
	}
	return openapi.GetAuthMe401ApplicationProblemPlusJSONResponse(problem), nil
}

func toStaffMemberResponse(record StaffRecord) (openapi.StaffMember, error) {
	var staffID openapi_types.UUID
	if err := staffID.UnmarshalText([]byte(record.ID)); err != nil {
		return openapi.StaffMember{}, fmt.Errorf("parse staff member id: %w", err)
	}
	return openapi.StaffMember{
		Id:                    staffID,
		Email:                 openapi_types.Email(record.Email),
		DisplayName:           record.DisplayName,
		Roles:                 record.Roles,
		MustChangePassword:    record.MustChangePassword,
		TempPasswordExpiresAt: record.TempPasswordExpiresAt,
	}, nil
}

func unauthorizedProblem(detail, instance string) openapi.ProblemDetails {
	return openapi.ProblemDetails{
		Type:     "https://gov-portal.local/problems/unauthorized",
		Title:    "Unauthorized",
		Status:   401,
		Detail:   &detail,
		Instance: &instance,
	}
}

func validationProblem(detail, instance string) openapi.ProblemDetails {
	return openapi.ProblemDetails{
		Type:     "https://gov-portal.local/problems/validation-error",
		Title:    "Unprocessable Entity",
		Status:   422,
		Detail:   &detail,
		Instance: &instance,
	}
}

func loginValidationProblem(detail string) openapi.PostAuthLogin422ApplicationProblemPlusJSONResponse {
	return openapi.PostAuthLogin422ApplicationProblemPlusJSONResponse(
		validationProblem(detail, "/api/v1/auth/login"),
	)
}
