package navigation

import (
	"context"
)

type Service struct {
	repo Repository
}

func NewService(repo Repository) *Service {
	return &Service{repo: repo}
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
