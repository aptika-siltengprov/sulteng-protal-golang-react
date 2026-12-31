package uploads

import (
	"archive/zip"
	"bytes"
	"encoding/csv"
	"io"
	"path/filepath"
	"regexp"
	"strings"
	"unicode"
	"unicode/utf8"
)

type DetectedFile struct {
	MIMEType string
	Ext      string
	MaxBytes int64
	IsImage  bool
}

var (
	nonSlugRe     = regexp.MustCompile(`[^a-z0-9\-]+`)
	multiHyphenRe = regexp.MustCompile(`-+`)

	mimeByExt = map[string]struct {
		MIMEType string
		IsImage  bool
	}{
		".jpg":  {MIMEType: MIMEJPEG, IsImage: true},
		".png":  {MIMEType: MIMEPNG, IsImage: true},
		".webp": {MIMEType: MIMEWebP, IsImage: true},
		".pdf":  {MIMEType: MIMEPDF, IsImage: false},
		".xlsx": {MIMEType: MIMEXLSX, IsImage: false},
		".csv":  {MIMEType: MIMECSV, IsImage: false},
		".docx": {MIMEType: MIMEDOCX, IsImage: false},
		".zip":  {MIMEType: MIMEZIP, IsImage: false},
	}
)

func DetectFileType(head []byte, r io.ReaderAt, size int64, originalFilename string) (DetectedFile, bool) {
	switch {
	case bytes.HasPrefix(head, []byte{0xFF, 0xD8, 0xFF}):
		return DetectedFile{MIMEType: MIMEJPEG, Ext: ".jpg", MaxBytes: MaxImageBytes, IsImage: true}, true
	case bytes.HasPrefix(head, []byte{0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A}):
		return DetectedFile{MIMEType: MIMEPNG, Ext: ".png", MaxBytes: MaxImageBytes, IsImage: true}, true
	case len(head) >= 12 && bytes.Equal(head[0:4], []byte("RIFF")) && bytes.Equal(head[8:12], []byte("WEBP")):
		return DetectedFile{MIMEType: MIMEWebP, Ext: ".webp", MaxBytes: MaxImageBytes, IsImage: true}, true
	case bytes.HasPrefix(head, []byte("%PDF-")):
		return DetectedFile{MIMEType: MIMEPDF, Ext: ".pdf", MaxBytes: MaxDocumentBytes, IsImage: false}, true
	case isZIPSignature(head):
		return detectZIPVariant(r, size)
	}

	if strings.EqualFold(filepath.Ext(originalFilename), ".csv") && isValidCSV(r, size) {
		return DetectedFile{MIMEType: MIMECSV, Ext: ".csv", MaxBytes: MaxDocumentBytes, IsImage: false}, true
	}

	return DetectedFile{}, false
}

func isZIPSignature(head []byte) bool {
	return bytes.HasPrefix(head, []byte("PK\x03\x04")) ||
		bytes.HasPrefix(head, []byte("PK\x05\x06")) ||
		bytes.HasPrefix(head, []byte("PK\x07\x08"))
}

func detectZIPVariant(r io.ReaderAt, size int64) (DetectedFile, bool) {
	zr, err := zip.NewReader(r, size)
	if err != nil {
		return DetectedFile{}, false
	}
	var hasContentTypes, hasWordDoc, hasWorkbook bool
	for _, f := range zr.File {
		switch f.Name {
		case "[Content_Types].xml":
			hasContentTypes = true
		case "word/document.xml":
			hasWordDoc = true
		case "xl/workbook.xml":
			hasWorkbook = true
		}
	}
	if hasContentTypes && hasWordDoc {
		return DetectedFile{MIMEType: MIMEDOCX, Ext: ".docx", MaxBytes: MaxDocumentBytes, IsImage: false}, true
	}
	if hasContentTypes && hasWorkbook {
		return DetectedFile{MIMEType: MIMEXLSX, Ext: ".xlsx", MaxBytes: MaxDocumentBytes, IsImage: false}, true
	}
	return DetectedFile{MIMEType: MIMEZIP, Ext: ".zip", MaxBytes: MaxDocumentBytes, IsImage: false}, true
}

func isValidCSV(r io.ReaderAt, size int64) bool {
	if size <= 0 {
		return false
	}
	sr := io.NewSectionReader(r, 0, size)
	data, err := io.ReadAll(sr)
	if err != nil || !utf8.Valid(data) {
		return false
	}
	for _, b := range data {
		if b < 0x20 && b != '\t' && b != '\n' && b != '\r' {
			return false
		}
	}
	trimmed := strings.TrimSpace(strings.ToLower(string(data)))
	if trimmed == "" || strings.HasPrefix(trimmed, "<") {
		return false
	}
	cr := csv.NewReader(bytes.NewReader(data))
	cr.FieldsPerRecord = -1
	records, err := cr.ReadAll()
	return err == nil && len(records) > 0
}

func SanitizeFilenameStem(originalFilename string) string {
	base := filepath.Base(strings.ReplaceAll(originalFilename, `\`, "/"))
	ext := filepath.Ext(base)
	stem := strings.TrimSuffix(base, ext)
	stem = strings.Map(func(r rune) rune {
		if unicode.IsSpace(r) || r == '_' {
			return '-'
		}
		return r
	}, strings.ToLower(strings.TrimSpace(stem)))
	stem = nonSlugRe.ReplaceAllString(stem, "-")
	stem = multiHyphenRe.ReplaceAllString(stem, "-")
	stem = strings.Trim(stem, "-")
	if len(stem) > 64 {
		stem = strings.TrimRight(stem[:64], "-")
	}
	if stem == "" {
		return "file"
	}
	return stem
}

func BuildStorageKey(id, stem, ext string) string {
	return id + "-" + stem + ext
}

func ContentInfoForExt(ext string) (mimeType string, isImage bool, ok bool) {
	info, exists := mimeByExt[strings.ToLower(ext)]
	if !exists {
		return "", false, false
	}
	return info.MIMEType, info.IsImage, true
}
