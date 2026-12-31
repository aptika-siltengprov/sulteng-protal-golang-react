package articles

import (
	"encoding/json"
	"errors"
	"fmt"
	"strings"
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
		if errors.As(err, &valErr) {
			return nil, valErr
		}
		return nil, ValidationError{Detail: "blocks must be a valid array of article blocks."}
	}
	if blocks == nil {
		return []Block{}, nil
	}
	return blocks, nil
}
