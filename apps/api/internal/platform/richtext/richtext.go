package richtext

import (
	"bytes"
	"errors"
	"net/url"
	"strings"
	"unicode"

	"github.com/microcosm-cc/bluemonday"
	"golang.org/x/net/html"
	"golang.org/x/net/html/atom"
)

const MaxBytes = 256 * 1024

var ErrTooLarge = errors.New("content exceeds maximum size of 256 KB")

var (
	policy     = buildPolicy()
	textPolicy = bluemonday.StrictPolicy()
)

func buildPolicy() *bluemonday.Policy {
	p := bluemonday.NewPolicy()
	p.SkipElementsContent("script", "style", "iframe", "object", "embed", "noscript", "svg", "template")
	p.AllowElements(
		"h2", "h3", "h4",
		"p", "br",
		"strong", "b", "em", "i", "u", "s", "del",
		"ul", "ol", "li",
		"blockquote", "hr",
	)
	p.AllowAttrs("href").OnElements("a")
	p.AllowURLSchemes("http", "https", "mailto")
	p.RequireParseableURLs(true)
	return p
}

func Sanitize(raw *string) (*string, error) {
	if raw == nil {
		return nil, nil
	}
	if len(*raw) > MaxBytes {
		return nil, ErrTooLarge
	}

	cleaned := policy.Sanitize(*raw)
	cleaned = normalizeLinks(cleaned)
	if !HasVisibleText(cleaned) {
		return nil, nil
	}

	trimmed := strings.TrimSpace(cleaned)
	return &trimmed, nil
}

func HasVisibleText(raw string) bool {
	if raw == "" {
		return false
	}
	stripped := textPolicy.Sanitize(raw)
	unescaped := html.UnescapeString(stripped)
	for _, r := range unescaped {
		if !unicode.IsSpace(r) {
			return true
		}
	}
	return false
}

// normalizeLinks enforces rel="noopener noreferrer" on all valid anchor links
// and adds target="_blank" only for external http/https URLs (leaving mailto clean).
func normalizeLinks(fragment string) string {
	if !strings.Contains(fragment, "<a") {
		return fragment
	}

	nodes, err := html.ParseFragment(strings.NewReader(fragment), &html.Node{
		Type:     html.ElementNode,
		DataAtom: atom.Body,
		Data:     "body",
	})
	if err != nil {
		return fragment
	}

	var buf bytes.Buffer
	for _, node := range nodes {
		walkAndNormalizeLinks(node)
		if err := html.Render(&buf, node); err != nil {
			return fragment
		}
	}
	return buf.String()
}

func walkAndNormalizeLinks(n *html.Node) {
	if n.Type == html.ElementNode && n.DataAtom == atom.A {
		href := ""
		for _, attr := range n.Attr {
			if attr.Key == "href" {
				href = strings.TrimSpace(attr.Val)
				break
			}
		}

		if scheme, ok := validLinkScheme(href); ok {
			attrs := []html.Attribute{
				{Key: "href", Val: href},
				{Key: "rel", Val: "noopener noreferrer"},
			}
			if scheme == "http" || scheme == "https" {
				attrs = append(attrs, html.Attribute{Key: "target", Val: "_blank"})
			}
			n.Attr = attrs
		} else {
			n.Attr = nil
		}
	}

	for c := n.FirstChild; c != nil; c = c.NextSibling {
		walkAndNormalizeLinks(c)
	}
}

func validLinkScheme(raw string) (string, bool) {
	if raw == "" {
		return "", false
	}
	u, err := url.Parse(raw)
	if err != nil {
		return "", false
	}
	scheme := strings.ToLower(u.Scheme)
	switch scheme {
	case "http", "https":
		return scheme, u.Host != ""
	case "mailto":
		return scheme, u.Opaque != ""
	default:
		return "", false
	}
}
