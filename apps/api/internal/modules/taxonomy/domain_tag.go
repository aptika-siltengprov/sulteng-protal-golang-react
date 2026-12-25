package taxonomy

import (
	"errors"
	"time"
)

var (
	ErrTagNotFound  = errors.New("tag not found")
	ErrTagSlugTaken = errors.New("tag slug is already in use")
	ErrTagInUse     = errors.New("tag is in use and cannot be deleted")
)

type Tag struct {
	ID          string
	Name        string
	Slug        string
	Description *string
	ArchivedAt  *time.Time
	UsageCount  int64
	CreatedAt   time.Time
	UpdatedAt   time.Time
}

func (t Tag) Status() string {
	if t.ArchivedAt != nil {
		return StatusArchived
	}
	return StatusActive
}

type TagListFilter struct {
	Status string
	Search string
}

type CreateTagInput struct {
	Name        string
	Slug        *string
	Description *string
}

type UpdateTagInput struct {
	ID          string
	Name        *string
	Slug        *string
	Description *string
	HasDesc     bool
}
