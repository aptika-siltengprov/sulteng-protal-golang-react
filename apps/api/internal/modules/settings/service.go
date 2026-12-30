package settings

import (
	"context"
	"errors"
	"time"

	platformauth "gov-portal/api/internal/platform/auth"
)

type Service struct {
	repo  Repository
	staff StaffReader
	now   func() time.Time
}

func NewService(repo Repository, staff StaffReader) *Service {
	return &Service{
		repo:  repo,
		staff: staff,
		now:   time.Now,
	}
}

func (s *Service) Authenticate(ctx context.Context, staffID string, sessionVersion int) (StaffIdentity, error) {
	if s.staff == nil {
		return StaffIdentity{}, ErrUnauthorized
	}
	identity, err := s.staff.GetByID(ctx, staffID)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return StaffIdentity{}, ErrUnauthorized
		}
		return StaffIdentity{}, err
	}
	if err := platformauth.ValidateSessionIdentity(identity, sessionVersion, s.now()); err != nil {
		return StaffIdentity{}, err
	}
	return identity, nil
}

func (s *Service) Get(ctx context.Context) (SiteSettings, error) {
	return s.repo.Get(ctx)
}

func (s *Service) Update(ctx context.Context, actor StaffIdentity, input UpdateInput) (SiteSettings, error) {
	if !CanManageSiteSettings(actor) {
		return SiteSettings{}, ErrForbidden
	}
	normalized, err := ValidateAndNormalize(input)
	if err != nil {
		return SiteSettings{}, err
	}
	return s.repo.Update(ctx, normalized, actor.ID)
}
