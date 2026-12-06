# FleetOps global styles

`src/main.tsx` already imports `src/index.css`, which loads this theme and the reusable component classes. No per-component stylesheet import is needed.

`theme.css` exposes the DESIGN.md frontmatter palette and type scale as Tailwind v4 tokens. The guide's component specifications use a different slate palette; semantic tokens such as `canvas`, `panel`, `elevated`, `content`, and `action` preserve those values without replacing the frontmatter tokens.

```tsx
<section className="bg-canvas p-margin text-content">
  <h1 className="fo-heading">Fleet overview</h1>
  <p className="text-body-md text-muted">Current operational status</p>
  <Card className="p-space-lg">
    <span className="fo-badge fo-badge--operational">Operational</span>
    <span className="fo-code">ASSET-0042</span>
    <Button variant="primary">Create work order</Button>
  </Card>
</section>
```

Import `Button` and `Card` from their existing `components/ui` modules. Button supports `primary`, `secondary`, `destructive`, and `ghost`. Utilities passed through `className` override component defaults.

Available classes:

| Purpose | Classes |
| --- | --- |
| Typography | `fo-heading`, `fo-label`, `fo-code`, `fo-numeric`; Tailwind `text-headline-lg`, `text-body-md`, etc. |
| Layout | `fo-grid` (4/8/12 columns), `fo-metrics` (1/2/4 columns); use column spans on grid children |
| Surfaces | `fo-panel`, `fo-card` |
| Controls | `fo-input`, `fo-checkbox` |
| Status | `fo-badge` (neutral), plus `fo-badge--operational`, `fo-badge--warning`, or `fo-badge--critical`; add `fo-badge--live` for an animated dot |
| Tables | `fo-table-container`, `fo-table`, `fo-pagination`; `aria-selected="true"` styles selected rows |
| Menus | `fo-menu`, `fo-menu-item`, `fo-menu-item--destructive` |
| Dialogs | `fo-modal`, `fo-modal-actions` |

Use `fo-modal` on a native `<dialog>` opened with `showModal()` for its backdrop and native modal behavior. Menu, table, and form classes provide presentation; React components must supply labels, keyboard interactions, and state. Live animation respects reduced motion.

Inter uses the existing font stack with system fallbacks; no remote font dependency is added. Supply a licensed local Inter font with `@font-face` if exact typography is required.

Existing page utilities such as `bg-white` and `text-slate-900` remain explicit overrides. Adopt semantic utilities (`bg-panel`, `text-content`, `border-divider`, `bg-action`) as those pages migrate to the design system. Custom CSS can reference the same tokens, e.g. `color: var(--color-muted)`.
