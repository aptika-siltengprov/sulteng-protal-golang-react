package staff

import (
	"context"
	"errors"
	"fmt"
	"strings"

	"github.com/jackc/pgx/v5"

	gendb "gov-portal/api/internal/gen/db"
	platformdb "gov-portal/api/internal/platform/db"
)

func (r *Repository) GetByEmail(ctx context.Context, email string) (StaffMember, error) {
	row, err := r.queries.GetStaffMemberByEmail(ctx, NormalizeEmail(email))
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return StaffMember{}, ErrNotFound
		}
		return StaffMember{}, fmt.Errorf("get staff member by email: %w", err)
	}
	return hydrateFromRow(ctx, r.queries, staffRow(row))
}

func (r *Repository) GetByID(ctx context.Context, id string) (StaffMember, error) {
	pgID, err := platformdb.ParseUUID(id)
	if err != nil {
		return StaffMember{}, ErrNotFound
	}
	row, err := r.queries.GetStaffMemberByID(ctx, pgID)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return StaffMember{}, ErrNotFound
		}
		return StaffMember{}, fmt.Errorf("get staff member by id: %w", err)
	}
	return hydrateFromRow(ctx, r.queries, staffRow(row))
}

func (r *Repository) List(ctx context.Context, filter ListFilter) (ListResult, error) {
	page := filter.Page
	if page < 1 {
		page = DefaultPage
	}
	pageSize := filter.PageSize
	if pageSize < 1 {
		pageSize = DefaultPageSize
	}
	if pageSize > MaxPageSize {
		pageSize = MaxPageSize
	}
	offset := int32((page - 1) * pageSize)
	search := platformdb.EscapeLikePattern(strings.TrimSpace(filter.Search))
	roleFilter := strings.ToLower(strings.TrimSpace(filter.Role))
	statusFilter := strings.ToLower(strings.TrimSpace(filter.Status))

	total, err := r.queries.CountStaffMembers(ctx, gendb.CountStaffMembersParams{
		StatusFilter: statusFilter,
		Search:       search,
		RoleFilter:   roleFilter,
	})
	if err != nil {
		return ListResult{}, fmt.Errorf("count staff members: %w", err)
	}

	rows, err := r.queries.ListStaffMembers(ctx, gendb.ListStaffMembersParams{
		StatusFilter: statusFilter,
		Search:       search,
		RoleFilter:   roleFilter,
		LimitCount:   int32(pageSize),
		OffsetCount:  offset,
	})
	if err != nil {
		return ListResult{}, fmt.Errorf("list staff members: %w", err)
	}

	items, err := hydrateRows(ctx, r.queries, rows)
	if err != nil {
		return ListResult{}, err
	}

	totalPages := 0
	if total > 0 {
		totalPages = int((total + int64(pageSize) - 1) / int64(pageSize))
	}

	return ListResult{
		Items:      items,
		Page:       page,
		PageSize:   pageSize,
		TotalItems: total,
		TotalPages: totalPages,
	}, nil
}
