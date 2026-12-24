# Admin page layout

The layout in `apps/web/src/routes/admin.tsx` renders `AppHeader` and wraps the route outlet in `PageContent`. Both components live in `apps/web/src/components/common/app-shell/`.

## Page actions

Define top-right page actions inside `<HeaderActions>` in the page or feature component that owns their state and handlers. Keep controls that affect only a row or form beside that row or form.

```tsx
import { HeaderActions } from '@/components/common/app-shell/header-actions-context';
import { Button } from '@/components/ui/button';

<HeaderActions>
	<Button onClick={onCreate}>Create exhibition</Button>
</HeaderActions>
```

The shell provides `HeaderActionsProvider` and a single `HeaderActionsSlot`. The portal renders the buttons in that slot while their owner is mounted. Omit `HeaderActions` on pages without actions. Keep page-specific buttons out of `AppHeader`.

For example, the dashboard renders `SystemStatus`. Its Refresh button and query handler live together in `apps/web/src/components/system-status.tsx`. Search for `<HeaderActions>` to locate an existing button.

### Button size and priority

Use default-size buttons for page actions. Never use small or extra-small sizes. When actions are present, give the main action the primary style by omitting `variant` and `size` on `<Button>`.

| Actions | Header layout |
| --- | --- |
| 1 | Show the action as primary. |
| 2 | Show one primary button and one `variant="secondary"` button. |
| 3 or more | Keep only the primary action visible as a standalone button. Group all other actions in the icon-only dropdown. |

Use an icon-only ellipsis button for the dropdown trigger with `variant="secondary"`, `size="icon"`, and `aria-label="More actions"`. This matches the default button height.

## Breadcrumbs and headings

- Set `staticData.breadcrumb`, `staticData.title`, and optional `staticData.description` on the route. Breadcrumbs follow the matched route hierarchy. Parent crumbs are links.
- Return `breadcrumbLabel`, `headerTitle`, or `headerDescription` from the route loader to override the corresponding static value for dynamic content. See `apps/web/src/routes/admin/index.tsx`.
- The deepest match with a title or description supplies both fields. Let the header render the page heading once. Start content sections at `h2`.
- Keep essential instructions in the page body because the header hides the description on smaller screens.

## Content spacing

Return page sections as siblings in a fragment. Avoid nesting another `PageContent` or repeating page padding and width constraints. Change shared padding, maximum width, and section spacing in `page-content.tsx`. Keep section-specific grids and spacing local.
