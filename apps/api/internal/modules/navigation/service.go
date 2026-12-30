package navigation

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

func (s *Service) GetPublic(ctx context.Context) (PortalNavigation, error) {
	nav, err := s.repo.Get(ctx)
	if err != nil {
		return PortalNavigation{}, err
	}
	visibleMenus := make([]NavMenuItem, 0, len(nav.Menus))
	for _, menu := range nav.Menus {
		if menu.Visible {
			visibleMenus = append(visibleMenus, menu)
		}
	}
	nav.Menus = visibleMenus
	return nav, nil
}

func (s *Service) GetAdmin(ctx context.Context, actor StaffIdentity) (PortalNavigation, error) {
	if !CanManagePortalNavigation(actor) {
		return PortalNavigation{}, ErrForbidden
	}
	return s.repo.Get(ctx)
}

func (s *Service) Update(ctx context.Context, actor StaffIdentity, input UpdateInput) (PortalNavigation, error) {
	if !CanManagePortalNavigation(actor) {
		return PortalNavigation{}, ErrForbidden
	}
	normalized, err := ValidateAndNormalize(input)
	if err != nil {
		return PortalNavigation{}, err
	}
	return s.repo.Update(ctx, normalized, actor.ID)
}
