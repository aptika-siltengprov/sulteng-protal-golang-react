package articles

import (
	"fmt"
	"net/url"
	"regexp"
	"slices"
	"strings"

	"gov-portal/api/internal/platform/richtext"
)

var (
	uuidRe            = regexp.MustCompile(`^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$`)
	validOrientations = []string{"landscape", "portrait", "square"}
	validVideoOrients = []string{"landscape", "portrait"}
	validCalloutTones = []string{"info", "notice", "legal"}
	validFileFormats  = []string{"PDF", "XLSX", "CSV", "DOCX", "ZIP"}
	validVideoSources = []string{"youtube", "embed", "native"}
)

func validateBlockURL(fieldName string, raw string) error {
	trimmed := strings.TrimSpace(raw)
	if trimmed == "" {
		return ValidationError{Detail: fieldName + " is required."}
	}
	if isSafeUploadPath(trimmed) {
		return nil
	}
	u, err := url.Parse(trimmed)
	if err != nil || u.Scheme != "https" || u.Host == "" {
		return ValidationError{Detail: fieldName + " must be a valid https:// or /uploads/ URL."}
	}
	return nil
}

func validateArticleForSave(art Article) error {
	if strings.TrimSpace(art.Title) == "" {
		return ValidationError{Detail: "title is required."}
	}
	if err := validateAssetURL("coverImageUrl", art.CoverImageUrl); err != nil {
		return err
	}
	if art.Status != StatusPublished {
		return nil
	}

	if art.CategoryID == nil || strings.TrimSpace(*art.CategoryID) == "" {
		return ValidationError{Detail: "categoryId is required when publishing an article."}
	}
	if art.PublishingUnit == nil || strings.TrimSpace(*art.PublishingUnit) == "" {
		return ValidationError{Detail: "publishingUnit is required when publishing an article."}
	}

	hasBlocks := len(art.Blocks) > 0
	hasLegacyBody := art.Body != nil && richtext.HasVisibleText(*art.Body)
	if !hasBlocks && !hasLegacyBody {
		return ValidationError{Detail: "At least one article block or non-empty body is required when publishing an article."}
	}

	for i, b := range art.Blocks {
		if err := validateBlock(i, b); err != nil {
			return err
		}
	}
	return nil
}

func validateBlock(index int, b Block) error {
	prefix := fmt.Sprintf("blocks[%d]", index)
	if strings.TrimSpace(b.ID) == "" {
		return ValidationError{Detail: prefix + ".id is required."}
	}

	switch b.Type {
	case BlockTypeText:
		if b.Text == nil || len(b.Text.Paragraphs) == 0 {
			return ValidationError{Detail: prefix + ".paragraphs must contain at least one paragraph."}
		}
		for j, p := range b.Text.Paragraphs {
			if strings.TrimSpace(p) == "" {
				return ValidationError{Detail: fmt.Sprintf("%s.paragraphs[%d] must not be empty.", prefix, j)}
			}
		}
		if b.Text.HeadingLevel != nil && *b.Text.HeadingLevel != 2 && *b.Text.HeadingLevel != 3 {
			return ValidationError{Detail: prefix + ".headingLevel must be 2 or 3."}
		}
		return nil

	case BlockTypeQuote:
		if b.Quote == nil {
			return ValidationError{Detail: prefix + " quote payload is required."}
		}
		if strings.TrimSpace(b.Quote.Quote) == "" {
			return ValidationError{Detail: prefix + ".quote is required."}
		}
		if strings.TrimSpace(b.Quote.Speaker) == "" {
			return ValidationError{Detail: prefix + ".speaker is required."}
		}
		if strings.TrimSpace(b.Quote.Role) == "" {
			return ValidationError{Detail: prefix + ".role is required."}
		}
		return nil

	case BlockTypeCallout:
		if b.Callout == nil {
			return ValidationError{Detail: prefix + " callout payload is required."}
		}
		if !slices.Contains(validCalloutTones, b.Callout.Tone) {
			return ValidationError{Detail: prefix + ".tone must be info, notice, or legal."}
		}
		if strings.TrimSpace(b.Callout.Eyebrow) == "" {
			return ValidationError{Detail: prefix + ".eyebrow is required."}
		}
		if strings.TrimSpace(b.Callout.Title) == "" {
			return ValidationError{Detail: prefix + ".title is required."}
		}
		if strings.TrimSpace(b.Callout.Body) == "" {
			return ValidationError{Detail: prefix + ".body is required."}
		}
		return nil

	case BlockTypeList:
		if b.List == nil || len(b.List.Items) == 0 {
			return ValidationError{Detail: prefix + ".items must contain at least one item."}
		}
		for j, item := range b.List.Items {
			if strings.TrimSpace(item.Text) == "" {
				return ValidationError{Detail: fmt.Sprintf("%s.items[%d].text is required.", prefix, j)}
			}
		}
		return nil

	case BlockTypeImage:
		if b.Image == nil {
			return ValidationError{Detail: prefix + " image payload is required."}
		}
		return validateMediaImage(prefix+".image", b.Image.Image)

	case BlockTypeImageGrid:
		if b.ImageGrid == nil || len(b.ImageGrid.Items) == 0 {
			return ValidationError{Detail: prefix + ".items must contain at least one image."}
		}
		for j, img := range b.ImageGrid.Items {
			if err := validateMediaImage(fmt.Sprintf("%s.items[%d]", prefix, j), img); err != nil {
				return err
			}
		}
		return nil

	case BlockTypeImageCarousel:
		if b.ImageCarousel == nil || len(b.ImageCarousel.Slides) == 0 {
			return ValidationError{Detail: prefix + ".slides must contain at least one image."}
		}
		for j, slide := range b.ImageCarousel.Slides {
			if err := validateMediaImage(fmt.Sprintf("%s.slides[%d]", prefix, j), slide); err != nil {
				return err
			}
		}
		return nil

	case BlockTypeFile:
		if b.File == nil || len(b.File.Files) == 0 {
			return ValidationError{Detail: prefix + ".files must contain at least one file."}
		}
		for j, f := range b.File.Files {
			fp := fmt.Sprintf("%s.files[%d]", prefix, j)
			if strings.TrimSpace(f.Title) == "" {
				return ValidationError{Detail: fp + ".title is required."}
			}
			if !slices.Contains(validFileFormats, f.Format) {
				return ValidationError{Detail: fp + ".format must be PDF, XLSX, CSV, DOCX, or ZIP."}
			}
			if err := validateBlockURL(fp+".downloadUrl", f.DownloadURL); err != nil {
				return err
			}
		}
		return nil

	case BlockTypeTable:
		if b.Table == nil {
			return ValidationError{Detail: prefix + " table payload is required."}
		}
		if strings.TrimSpace(b.Table.Title) == "" {
			return ValidationError{Detail: prefix + ".title is required."}
		}
		if len(b.Table.Columns) == 0 {
			return ValidationError{Detail: prefix + ".columns must contain at least one column."}
		}
		seen := make(map[string]struct{}, len(b.Table.Columns))
		for j, col := range b.Table.Columns {
			key := strings.TrimSpace(col.Key)
			if key == "" {
				return ValidationError{Detail: fmt.Sprintf("%s.columns[%d].key is required.", prefix, j)}
			}
			if strings.TrimSpace(col.Label) == "" {
				return ValidationError{Detail: fmt.Sprintf("%s.columns[%d].label is required.", prefix, j)}
			}
			if _, dup := seen[key]; dup {
				return ValidationError{Detail: fmt.Sprintf("%s.columns[%d].key is duplicate.", prefix, j)}
			}
			seen[key] = struct{}{}
		}
		return nil

	case BlockTypeVideo:
		if b.Video == nil {
			return ValidationError{Detail: prefix + " video payload is required."}
		}
		if strings.TrimSpace(b.Video.Title) == "" {
			return ValidationError{Detail: prefix + ".title is required."}
		}
		if !slices.Contains(validVideoSources, b.Video.SourceType) {
			return ValidationError{Detail: prefix + ".sourceType must be youtube, embed, or native."}
		}
		if err := validateBlockURL(prefix+".url", b.Video.URL); err != nil {
			return err
		}
		if !slices.Contains(validVideoOrients, b.Video.Orientation) {
			return ValidationError{Detail: prefix + ".orientation must be landscape or portrait."}
		}
		if err := validateBlockURL(prefix+".poster", b.Video.Poster); err != nil {
			return err
		}
		if strings.TrimSpace(b.Video.PosterAlt) == "" {
			return ValidationError{Detail: prefix + ".posterAlt is required."}
		}
		return nil

	case BlockTypeEvent:
		if b.Event == nil || len(b.Event.EventIDs) == 0 {
			return ValidationError{Detail: prefix + ".eventIds must contain at least one event UUID."}
		}
		for j, eid := range b.Event.EventIDs {
			if !uuidRe.MatchString(strings.TrimSpace(eid)) {
				return ValidationError{Detail: fmt.Sprintf("%s.eventIds[%d] must be a valid UUID.", prefix, j)}
			}
		}
		return nil

	case BlockTypeDivider:
		return nil

	default:
		return ValidationError{Detail: fmt.Sprintf("%s.type %q is unknown.", prefix, b.Type)}
	}
}

func validateMediaImage(prefix string, img MediaImage) error {
	if err := validateBlockURL(prefix+".src", img.Src); err != nil {
		return err
	}
	if strings.TrimSpace(img.Alt) == "" {
		return ValidationError{Detail: prefix + ".alt is required."}
	}
	if !slices.Contains(validOrientations, img.Orientation) {
		return ValidationError{Detail: prefix + ".orientation must be landscape, portrait, or square."}
	}
	return nil
}
