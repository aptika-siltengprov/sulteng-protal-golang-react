package content

import (
	"regexp"
	"strings"
	"unicode"
)

var (
	slugSeparatorRe = regexp.MustCompile(`[_\-]+`)
	slugInvalidRe   = regexp.MustCompile(`[^a-z0-9\-]+`)
	multiHyphenRe   = regexp.MustCompile(`-+`)
)

func NormalizeSlug(raw string) string {
	s := strings.Map(func(r rune) rune {
		if unicode.IsSpace(r) || unicode.Is(unicode.Z, r) {
			return '-'
		}
		return r
	}, strings.ToLower(strings.TrimSpace(raw)))
	s = slugSeparatorRe.ReplaceAllString(s, "-")
	s = slugInvalidRe.ReplaceAllString(s, "")
	s = multiHyphenRe.ReplaceAllString(s, "-")
	return strings.Trim(s, "-")
}
