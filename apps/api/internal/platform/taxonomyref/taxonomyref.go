package taxonomyref

import (
	"context"
	"errors"
	"slices"
	"strings"
	"time"
)

var ErrNotFound = errors.New("taxonomy record not found")

type Ref struct {
	ID         string
	Name       string
	Slug       string
	ArchivedAt *time.Time
}

func (r Ref) Status() string {
	if r.ArchivedAt != nil {
		return "archived"
	}
	return "active"
}

type CategoryInfo struct {
	ID          string
	ContentType string
	Name        string
	Slug        string
	ArchivedAt  *time.Time
}

type Reader interface {
	GetCategoryByID(ctx context.Context, id string) (CategoryInfo, error)
	GetCategoryByContentTypeAndSlug(ctx context.Context, contentType string, slug string) (CategoryInfo, error)
	ListCategoriesByIDs(ctx context.Context, ids []string) ([]Ref, error)
	GetTagBySlug(ctx context.Context, slug string) (Ref, error)
	ListTagsByIDs(ctx context.Context, ids []string) ([]Ref, error)
}

func ValidateCategory(
	ctx context.Context,
	reader Reader,
	contentType string,
	categoryID *string,
	prevCategoryID *string,
	validationErr func(detail string) error,
) error {
	if categoryID == nil {
		return nil
	}
	cat, err := reader.GetCategoryByID(ctx, *categoryID)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return validationErr("Selected category does not exist.")
		}
		return err
	}
	if cat.ContentType != contentType {
		return validationErr("Only " + contentType + " categories can be assigned to an " + contentType + ".")
	}
	unchanged := prevCategoryID != nil && *prevCategoryID == *categoryID
	if cat.ArchivedAt != nil && !unchanged {
		return validationErr("Archived categories cannot be newly assigned to an " + contentType + ".")
	}
	return nil
}

func ValidateTags(
	ctx context.Context,
	reader Reader,
	entityName string,
	tagIDs []string,
	prevTagIDs []string,
	validationErr func(detail string) error,
) error {
	if len(tagIDs) == 0 {
		return nil
	}
	tags, err := reader.ListTagsByIDs(ctx, tagIDs)
	if err != nil {
		return err
	}
	if len(tags) != len(tagIDs) {
		return validationErr("One or more selected tags do not exist.")
	}
	for _, tag := range tags {
		if tag.ArchivedAt != nil && !slices.Contains(prevTagIDs, tag.ID) {
			return validationErr("Archived tags cannot be newly assigned to an " + entityName + ".")
		}
	}
	return nil
}

func LoadCategoriesMap(ctx context.Context, reader Reader, ids []string) (map[string]Ref, error) {
	out := make(map[string]Ref, len(ids))
	if len(ids) == 0 {
		return out, nil
	}
	cats, err := reader.ListCategoriesByIDs(ctx, ids)
	if err != nil {
		return nil, err
	}
	for _, c := range cats {
		out[c.ID] = c
	}
	return out, nil
}

func LoadTagsMap(ctx context.Context, reader Reader, ids []string) (map[string]Ref, error) {
	out := make(map[string]Ref, len(ids))
	if len(ids) == 0 {
		return out, nil
	}
	tags, err := reader.ListTagsByIDs(ctx, ids)
	if err != nil {
		return nil, err
	}
	for _, t := range tags {
		out[t.ID] = t
	}
	return out, nil
}

func ResolveTags(tagIDs []string, tagMap map[string]Ref) []Ref {
	tags := make([]Ref, 0, len(tagIDs))
	for _, tid := range tagIDs {
		if ref, ok := tagMap[tid]; ok {
			tags = append(tags, ref)
		}
	}
	slices.SortFunc(tags, func(a, b Ref) int {
		if cmp := strings.Compare(a.Name, b.Name); cmp != 0 {
			return cmp
		}
		return strings.Compare(a.ID, b.ID)
	})
	return tags
}
