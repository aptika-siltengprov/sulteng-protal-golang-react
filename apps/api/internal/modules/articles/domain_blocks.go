package articles

import (
	"encoding/json"
	"fmt"
	"net/url"
	"regexp"
	"slices"
	"strings"

	"gov-portal/api/internal/platform/richtext"
)

const (
	BlockTypeText          = "text"
	BlockTypeQuote         = "quote"
	BlockTypeCallout       = "callout"
	BlockTypeList          = "list"
	BlockTypeImage         = "image"
	BlockTypeImageGrid     = "image-grid"
	BlockTypeImageCarousel = "image-carousel"
	BlockTypeFile          = "file"
	BlockTypeTable         = "table"
	BlockTypeVideo         = "video"
	BlockTypeEvent         = "event"
	BlockTypeDivider       = "divider"
)

var (
	uuidRe            = regexp.MustCompile(`^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$`)
	validOrientations = []string{"landscape", "portrait", "square"}
	validVideoOrients = []string{"landscape", "portrait"}
	validCalloutTones = []string{"info", "notice", "legal"}
	validFileFormats  = []string{"PDF", "XLSX", "CSV", "DOCX", "ZIP"}
	validVideoSources = []string{"youtube", "embed", "native"}
)

type MediaImage struct {
	ID          string `json:"id"`
	Src         string `json:"src"`
	Alt         string `json:"alt"`
	Title       string `json:"title,omitempty"`
	Orientation string `json:"orientation"`
	AspectRatio string `json:"aspectRatio,omitempty"`
	FigureLabel string `json:"figureLabel,omitempty"`
	Caption     string `json:"caption,omitempty"`
	Credit      string `json:"credit,omitempty"`
}

type TextBlock struct {
	IndexLabel   string   `json:"indexLabel,omitempty"`
	Heading      string   `json:"heading,omitempty"`
	HeadingLevel *int     `json:"headingLevel,omitempty"`
	Lead         bool     `json:"lead,omitempty"`
	DropCap      bool     `json:"dropCap,omitempty"`
	Paragraphs   []string `json:"paragraphs"`
}

type QuoteBlock struct {
	Quote       string `json:"quote"`
	Speaker     string `json:"speaker"`
	Role        string `json:"role"`
	Institution string `json:"institution,omitempty"`
}

type CalloutBlock struct {
	Tone    string   `json:"tone"`
	Eyebrow string   `json:"eyebrow"`
	Title   string   `json:"title"`
	Body    string   `json:"body"`
	Items   []string `json:"items,omitempty"`
}

type ListItem struct {
	Label string `json:"label,omitempty"`
	Text  string `json:"text"`
}

type ListBlock struct {
	Title   string     `json:"title,omitempty"`
	Ordered bool       `json:"ordered,omitempty"`
	Items   []ListItem `json:"items"`
}

type ImageBlock struct {
	Image    MediaImage `json:"image"`
	Layout   string     `json:"layout,omitempty"`
	HideText bool       `json:"hideText,omitempty"`
}

type ImageGridBlock struct {
	Title    string       `json:"title,omitempty"`
	Subtitle string       `json:"subtitle,omitempty"`
	Caption  string       `json:"caption,omitempty"`
	Layout   string       `json:"layout,omitempty"`
	Items    []MediaImage `json:"items"`
}

type ImageCarouselBlock struct {
	Title    string       `json:"title,omitempty"`
	Subtitle string       `json:"subtitle,omitempty"`
	Slides   []MediaImage `json:"slides"`
}

type AttachmentFile struct {
	ID               string `json:"id"`
	Code             string `json:"code"`
	Title            string `json:"title"`
	Format           string `json:"format"`
	SizeLabel        string `json:"sizeLabel"`
	UpdatedAt        string `json:"updatedAt"`
	Unit             string `json:"unit"`
	Summary          string `json:"summary"`
	DownloadFilename string `json:"downloadFilename"`
	DownloadURL      string `json:"downloadUrl"`
}

type FileBlock struct {
	Title    string           `json:"title,omitempty"`
	Subtitle string           `json:"subtitle,omitempty"`
	Files    []AttachmentFile `json:"files"`
}

type TableColumn struct {
	Key     string `json:"key"`
	Label   string `json:"label"`
	Align   string `json:"align,omitempty"`
	Numeric bool   `json:"numeric,omitempty"`
}

type TableBlock struct {
	Title               string              `json:"title"`
	Subtitle            string              `json:"subtitle,omitempty"`
	Columns             []TableColumn       `json:"columns"`
	Rows                []map[string]string `json:"rows"`
	FooterRow           map[string]string   `json:"footerRow,omitempty"`
	SourceNote          string              `json:"sourceNote,omitempty"`
	DownloadableCsvName string              `json:"downloadableCsvName,omitempty"`
}

type VideoChapter struct {
	TimeLabel string `json:"timeLabel"`
	Title     string `json:"title"`
}

type VideoBlock struct {
	Title         string         `json:"title"`
	Caption       string         `json:"caption"`
	SourceType    string         `json:"sourceType"`
	URL           string         `json:"url"`
	Orientation   string         `json:"orientation"`
	DurationLabel string         `json:"durationLabel,omitempty"`
	Credit        string         `json:"credit,omitempty"`
	Poster        string         `json:"poster"`
	PosterAlt     string         `json:"posterAlt"`
	Chapters      []VideoChapter `json:"chapters,omitempty"`
	Transcript    string         `json:"transcript,omitempty"`
}

type EventBlock struct {
	Title    string   `json:"title,omitempty"`
	Subtitle string   `json:"subtitle,omitempty"`
	Layout   string   `json:"layout,omitempty"`
	EventIDs []string `json:"eventIds"`
}

type DividerBlock struct {
	Label string `json:"label,omitempty"`
}

type Block struct {
	ID            string
	Type          string
	Text          *TextBlock
	Quote         *QuoteBlock
	Callout       *CalloutBlock
	List          *ListBlock
	Image         *ImageBlock
	ImageGrid     *ImageGridBlock
	ImageCarousel *ImageCarouselBlock
	File          *FileBlock
	Table         *TableBlock
	Video         *VideoBlock
	Event         *EventBlock
	Divider       *DividerBlock
}

type blockHeader struct {
	ID   string `json:"id"`
	Type string `json:"type"`
}

func (b Block) MarshalJSON() ([]byte, error) {
	var payload any
	switch b.Type {
	case BlockTypeText:
		if b.Text != nil {
			payload = *b.Text
		}
	case BlockTypeQuote:
		if b.Quote != nil {
			payload = *b.Quote
		}
	case BlockTypeCallout:
		if b.Callout != nil {
			payload = *b.Callout
		}
	case BlockTypeList:
		if b.List != nil {
			payload = *b.List
		}
	case BlockTypeImage:
		if b.Image != nil {
			payload = *b.Image
		}
	case BlockTypeImageGrid:
		if b.ImageGrid != nil {
			payload = *b.ImageGrid
		}
	case BlockTypeImageCarousel:
		if b.ImageCarousel != nil {
			payload = *b.ImageCarousel
		}
	case BlockTypeFile:
		if b.File != nil {
			payload = *b.File
		}
	case BlockTypeTable:
		if b.Table != nil {
			payload = *b.Table
		}
	case BlockTypeVideo:
		if b.Video != nil {
			payload = *b.Video
		}
	case BlockTypeEvent:
		if b.Event != nil {
			payload = *b.Event
		}
	case BlockTypeDivider:
		if b.Divider != nil {
			payload = *b.Divider
		}
	default:
		return nil, ValidationError{Detail: fmt.Sprintf("unknown block type %q.", b.Type)}
	}

	raw := make(map[string]any)
	if payload != nil {
		buf, err := json.Marshal(payload)
		if err != nil {
			return nil, err
		}
		if err := json.Unmarshal(buf, &raw); err != nil {
			return nil, err
		}
	}
	raw["id"] = b.ID
	raw["type"] = b.Type
	return json.Marshal(raw)
}

func (b *Block) UnmarshalJSON(data []byte) error {
	var hdr blockHeader
	if err := json.Unmarshal(data, &hdr); err != nil {
		return ValidationError{Detail: "Invalid block JSON structure."}
	}
	if strings.TrimSpace(hdr.Type) == "" {
		return ValidationError{Detail: "Block type is required."}
	}

	out := Block{ID: hdr.ID, Type: hdr.Type}
	switch hdr.Type {
	case BlockTypeText:
		var v TextBlock
		if err := json.Unmarshal(data, &v); err != nil {
			return ValidationError{Detail: "Invalid text block structure."}
		}
		out.Text = &v
	case BlockTypeQuote:
		var v QuoteBlock
		if err := json.Unmarshal(data, &v); err != nil {
			return ValidationError{Detail: "Invalid quote block structure."}
		}
		out.Quote = &v
	case BlockTypeCallout:
		var v CalloutBlock
		if err := json.Unmarshal(data, &v); err != nil {
			return ValidationError{Detail: "Invalid callout block structure."}
		}
		out.Callout = &v
	case BlockTypeList:
		var v ListBlock
		if err := json.Unmarshal(data, &v); err != nil {
			return ValidationError{Detail: "Invalid list block structure."}
		}
		out.List = &v
	case BlockTypeImage:
		var v ImageBlock
		if err := json.Unmarshal(data, &v); err != nil {
			return ValidationError{Detail: "Invalid image block structure."}
		}
		out.Image = &v
	case BlockTypeImageGrid:
		var v ImageGridBlock
		if err := json.Unmarshal(data, &v); err != nil {
			return ValidationError{Detail: "Invalid image-grid block structure."}
		}
		out.ImageGrid = &v
	case BlockTypeImageCarousel:
		var v ImageCarouselBlock
		if err := json.Unmarshal(data, &v); err != nil {
			return ValidationError{Detail: "Invalid image-carousel block structure."}
		}
		out.ImageCarousel = &v
	case BlockTypeFile:
		var v FileBlock
		if err := json.Unmarshal(data, &v); err != nil {
			return ValidationError{Detail: "Invalid file block structure."}
		}
		out.File = &v
	case BlockTypeTable:
		var v TableBlock
		if err := json.Unmarshal(data, &v); err != nil {
			return ValidationError{Detail: "Invalid table block structure."}
		}
		out.Table = &v
	case BlockTypeVideo:
		var v VideoBlock
		if err := json.Unmarshal(data, &v); err != nil {
			return ValidationError{Detail: "Invalid video block structure."}
		}
		out.Video = &v
	case BlockTypeEvent:
		var v EventBlock
		if err := json.Unmarshal(data, &v); err != nil {
			return ValidationError{Detail: "Invalid event block structure."}
		}
		out.Event = &v
	case BlockTypeDivider:
		var v DividerBlock
		if err := json.Unmarshal(data, &v); err != nil {
			return ValidationError{Detail: "Invalid divider block structure."}
		}
		out.Divider = &v
	default:
		return ValidationError{Detail: fmt.Sprintf("Unknown block type %q.", hdr.Type)}
	}
	*b = out
	return nil
}

func ParseBlocksJSON(raw []byte) ([]Block, error) {
	if len(raw) == 0 {
		return []Block{}, nil
	}
	var blocks []Block
	if err := json.Unmarshal(raw, &blocks); err != nil {
		var valErr ValidationError
		if ok := isValidationError(err, &valErr); ok {
			return nil, valErr
		}
		return nil, ValidationError{Detail: "blocks must be a valid array of article blocks."}
	}
	if blocks == nil {
		return []Block{}, nil
	}
	return blocks, nil
}

func isValidationError(err error, target *ValidationError) bool {
	if ve, ok := err.(ValidationError); ok {
		*target = ve
		return true
	}
	return false
}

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
	if err := validateHTTPURL("coverImageUrl", art.CoverImageUrl); err != nil {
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
