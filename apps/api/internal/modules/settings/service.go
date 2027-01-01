package settings

import (
	"context"
)

type Service struct {
	repo Repository
}

func NewService(repo Repository) *Service {
	return &Service{repo: repo}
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
