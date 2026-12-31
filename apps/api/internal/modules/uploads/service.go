package uploads

import (
	"context"
	"errors"
	"fmt"
	"io"
	"os"
	"time"

	"github.com/google/uuid"

	platformauth "gov-portal/api/internal/platform/auth"
	"gov-portal/api/internal/platform/storage"
)

const sniffBytes = 512

type Service struct {
	staff   StaffAuthenticator
	storage storage.Storage
}

func NewService(staff StaffAuthenticator, store storage.Storage) *Service {
	return &Service{
		staff:   staff,
		storage: store,
	}
}

func (s *Service) AuthenticateActor(ctx context.Context, staffID string, sessionVersion int, now time.Time) (StaffIdentity, error) {
	if staffID == "" {
		return StaffIdentity{}, ErrUnauthorized
	}
	member, err := s.staff.GetByID(ctx, staffID)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return StaffIdentity{}, ErrUnauthorized
		}
		return StaffIdentity{}, err
	}
	err = platformauth.ValidateSessionIdentity(platformauth.StaffIdentity{
		ID:                    member.ID,
		IsActive:              member.IsActive,
		DeletedAt:             member.DeletedAt,
		MustChangePassword:    member.MustChangePassword,
		TempPasswordExpiresAt: member.TempPasswordExpiresAt,
		SessionVersion:        member.SessionVersion,
		Roles:                 member.Roles,
	}, sessionVersion, now)
	if err != nil {
		if errors.Is(err, platformauth.ErrPasswordChangeRequired) {
			return StaffIdentity{}, ErrPasswordChangeRequired
		}
		return StaffIdentity{}, ErrUnauthorized
	}
	if !member.CanManageArticles() {
		return StaffIdentity{}, ErrForbidden
	}
	return member, nil
}

func (s *Service) Save(ctx context.Context, originalFilename string, r io.Reader) (Result, error) {
	tmp, err := os.CreateTemp("", "gov-portal-upload-*")
	if err != nil {
		return Result{}, fmt.Errorf("create temp upload: %w", err)
	}
	tmpPath := tmp.Name()
	defer func() {
		_ = tmp.Close()
		_ = os.Remove(tmpPath)
	}()

	size, err := io.Copy(tmp, io.LimitReader(r, MaxDocumentBytes+1))
	if err != nil {
		return Result{}, err
	}
	if size == 0 {
		return Result{}, ValidationError{Detail: "Uploaded file is empty."}
	}
	if size > MaxDocumentBytes {
		return Result{}, PayloadTooLargeError{Detail: "Document exceeds the maximum allowed size of 20 MB."}
	}

	if _, err := tmp.Seek(0, io.SeekStart); err != nil {
		return Result{}, fmt.Errorf("seek temp upload: %w", err)
	}
	head := make([]byte, min(int64(sniffBytes), size))
	n, err := io.ReadFull(tmp, head)
	if err != nil && !errors.Is(err, io.ErrUnexpectedEOF) {
		return Result{}, fmt.Errorf("read upload header: %w", err)
	}
	head = head[:n]

	detected, ok := DetectFileType(head, tmp, size, originalFilename)
	if !ok {
		return Result{}, ValidationError{Detail: "Unsupported or invalid file content."}
	}
	if size > detected.MaxBytes {
		if detected.IsImage {
			return Result{}, PayloadTooLargeError{Detail: "Image exceeds the maximum allowed size of 5 MB."}
		}
		return Result{}, PayloadTooLargeError{Detail: "Document exceeds the maximum allowed size of 20 MB."}
	}

	if _, err := tmp.Seek(0, io.SeekStart); err != nil {
		return Result{}, fmt.Errorf("rewind temp upload: %w", err)
	}
	stem := SanitizeFilenameStem(originalFilename)
	key := BuildStorageKey(uuid.NewString(), stem, detected.Ext)
	publicURL, err := s.storage.Put(ctx, key, io.LimitReader(tmp, size))
	if err != nil {
		return Result{}, fmt.Errorf("store upload: %w", err)
	}

	return Result{
		URL:      publicURL,
		Filename: stem + detected.Ext,
		MIMEType: detected.MIMEType,
		Size:     size,
	}, nil
}
