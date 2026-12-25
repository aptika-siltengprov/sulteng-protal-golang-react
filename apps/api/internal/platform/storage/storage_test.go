package storage

import (
	"bytes"
	"context"
	"os"
	"path/filepath"
	"testing"
)

func TestLocalStoragePutDeleteAndPublicURL(t *testing.T) {
	dir := t.TempDir()
	store, err := NewLocal(dir, "https://cdn.example.com/uploads/")
	if err != nil {
		t.Fatalf("NewLocal: %v", err)
	}

	url, err := store.Put(context.Background(), "events/2026/banner.png", bytes.NewReader([]byte("hello")))
	if err != nil {
		t.Fatalf("Put: %v", err)
	}
	if url != "https://cdn.example.com/uploads/events/2026/banner.png" {
		t.Fatalf("unexpected url: %s", url)
	}

	got, err := os.ReadFile(filepath.Join(dir, "events", "2026", "banner.png"))
	if err != nil {
		t.Fatalf("ReadFile: %v", err)
	}
	if string(got) != "hello" {
		t.Fatalf("got %q, want %q", string(got), "hello")
	}

	if err := store.Delete(context.Background(), "events/2026/banner.png"); err != nil {
		t.Fatalf("Delete: %v", err)
	}
	if err := store.Delete(context.Background(), "events/2026/banner.png"); err != nil {
		t.Fatalf("Delete non-existent should succeed: %v", err)
	}
}

func TestLocalStorageRejectsPathTraversal(t *testing.T) {
	dir := t.TempDir()
	store, err := NewLocal(dir, "/uploads")
	if err != nil {
		t.Fatalf("NewLocal: %v", err)
	}

	badKeys := []string{"..", "../secret.txt", "a/../../secret.txt", ".", "/"}
	for _, key := range badKeys {
		if _, err := store.Put(context.Background(), key, bytes.NewReader([]byte("x"))); err == nil {
			t.Errorf("Put(%q) succeeded, want error", key)
		}
		if err := store.Delete(context.Background(), key); err == nil {
			t.Errorf("Delete(%q) succeeded, want error", key)
		}
	}
}
