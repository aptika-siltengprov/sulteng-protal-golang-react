package richtext_test

import (
	"strings"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"gov-portal/api/internal/platform/richtext"
)

func strPtr(s string) *string { return &s }

func TestSanitize_AllowlistAndStripping(t *testing.T) {
	t.Parallel()

	cases := []struct {
		name string
		in   string
		want string
	}{
		{
			name: "preserves allowed semantic formatting",
			in:   `<h2>Section</h2><h3>Sub</h3><h4>Minor</h4><p>Text with <strong>bold</strong>, <em>italic</em>, <u>underline</u>, <s>strike</s>, and a<br/>break.</p><ul><li>One</li></ul><ol><li>Two</li></ol><blockquote><p>Quote</p></blockquote><hr/>`,
			want: `<h2>Section</h2><h3>Sub</h3><h4>Minor</h4><p>Text with <strong>bold</strong>, <em>italic</em>, <u>underline</u>, <s>strike</s>, and a<br/>break.</p><ul><li>One</li></ul><ol><li>Two</li></ol><blockquote><p>Quote</p></blockquote><hr/>`,
		},
		{
			name: "strips h1, img, iframe, table, and inline styles/classes/events",
			in:   `<h1 class="big" style="color:red">Title</h1><p onclick="alert(1)" style="font-size:20px">Keep me</p><img src="https://example.com/a.jpg" onerror="alert(1)"/><iframe src="https://evil.example"></iframe><table><tr><td>Cell</td></tr></table>`,
			want: `Title<p>Keep me</p>Cell`,
		},
		{
			name: "strips script and style elements including their contents",
			in:   `<p>Safe</p><script>alert(1)</script><style>body{display:none}</style>`,
			want: `<p>Safe</p>`,
		},
		{
			name: "script-only payload sanitizes to nil",
			in:   `<script>alert('xss')</script>`,
			want: ``,
		},
		{
			name: "empty markup normalizes to nil",
			in:   `<p></p><p><br></p><p>&nbsp;  &#160;</p>`,
			want: ``,
		},
		{
			name: "external http and https links get target blank and noopener noreferrer",
			in:   `<p><a href="https://example.go.id/docs" target="_self" rel="opener" onclick="evil()">Docs</a> and <a href="http://example.com">HTTP</a></p>`,
			want: `<p><a href="https://example.go.id/docs" rel="noopener noreferrer" target="_blank">Docs</a> and <a href="http://example.com" rel="noopener noreferrer" target="_blank">HTTP</a></p>`,
		},
		{
			name: "mailto link gets noopener noreferrer without target blank",
			in:   `<p><a href="mailto:info@example.go.id" target="_blank">Email us</a></p>`,
			want: `<p><a href="mailto:info@example.go.id" rel="noopener noreferrer">Email us</a></p>`,
		},
		{
			name: "disallowed link schemes are stripped",
			in:   `<p><a href="javascript:alert(1)">Bad JS</a> and <a href="data:text/html,<script>alert(1)</script>">Bad Data</a></p>`,
			want: `<p>Bad JS and Bad Data</p>`,
		},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			t.Parallel()
			got, err := richtext.Sanitize(strPtr(tc.in))
			require.NoError(t, err)
			if tc.want == "" {
				assert.Nil(t, got)
				return
			}
			require.NotNil(t, got)
			assert.Equal(t, tc.want, *got)
		})
	}
}

func TestSanitize_NilAndMaxBytesBoundary(t *testing.T) {
	t.Parallel()

	got, err := richtext.Sanitize(nil)
	require.NoError(t, err)
	assert.Nil(t, got)

	exact := strings.Repeat("a", richtext.MaxBytes)
	got, err = richtext.Sanitize(strPtr(exact))
	require.NoError(t, err)
	require.NotNil(t, got)
	assert.Equal(t, exact, *got)

	over := strings.Repeat("a", richtext.MaxBytes+1)
	got, err = richtext.Sanitize(strPtr(over))
	assert.Nil(t, got)
	assert.ErrorIs(t, err, richtext.ErrTooLarge)
}

func TestHasVisibleText(t *testing.T) {
	t.Parallel()

	cases := []struct {
		name string
		in   string
		want bool
	}{
		{"empty string", "", false},
		{"whitespace only", "   \n\t  ", false},
		{"empty paragraphs and br", "<p></p><p><br/></p>", false},
		{"nbsp entities only", "<p>&nbsp;&#160;\u00a0</p>", false},
		{"hr only", "<hr/>", false},
		{"plain text", "Hello", true},
		{"text inside tags", "<p>  <strong>News</strong> </p>", true},
		{"escaped text entity", "<p>&amp;</p>", true},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			t.Parallel()
			assert.Equal(t, tc.want, richtext.HasVisibleText(tc.in))
		})
	}
}
