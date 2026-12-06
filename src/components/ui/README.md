# FleetOps React components

Import components and their public types from `src/components/ui`. Styles load once through `src/index.css`. Components use the FleetOps theme and accept data and callbacks; they do not call APIs or fabricate operational data.

## Inventory

| Module | Exports |
| --- | --- |
| Button / Card | `Button`, `Card` |
| Display | `IconButton`, `StatusBadge`, `PriorityBadge`, `UserIdentity`, `PageHeader`, `PanelHeader`, `NoticeBanner`, `MetricCard`, `MetricStrip`, `EntitySummaryCell`, `RowActions`, `TimestampDisplay`, `IdentifierTag`, `DetailList`, `Toast` |
| Forms | `TextInput`, `TextArea`, `Select`, `FormField`, `SearchInput`, `FilterSelect`, `SegmentedControl`, `EntitySelect`, `CheckboxField`, `PasswordInput` |
| DataTable | `DataTable`, `Pagination` |
| Overlays | `Modal`, `Drawer`, `ConfirmationDialog` |
| Shell | `AppShell`, `SidebarNavigation`, `AppHeader`, `SystemStatusPanel`, `RoleSwitcher` |
| Fleet | `MaintenanceQueueCard`, `CameraPreviewCard`, `SparklineMetric`, `WorkflowStepper`, `CompletionChecklist`, `RoleOptionCard`, `AccountStateToggle`, `AssetReference` |

## Forms and actions

```tsx
import { Button, FormField, TextInput, PasswordInput } from './components/ui'

<form onSubmit={handleSubmit}>
  <FormField label="Asset name" required error={errors.name}>
    {field => <TextInput {...field} value={name} onChange={e => setName(e.target.value)} />}
  </FormField>
  <PasswordInput autoComplete="new-password" requirements="At least 12 characters" />
  <Button type="submit" loading={saving}>Save</Button>
</form>
```

`Button` defaults to `type="button"`. Variants: `primary`, `secondary`, `destructive`, `ghost`. `loading` disables interaction and exposes busy state. `IconButton` requires a descriptive `label`. Inputs accept native attributes and React 19 refs. `FormField` supplies the ID, required state, and validation description through its child function.

`SearchInput` takes `value` and `onValueChange`. `FilterSelect` takes native select props plus `label` and `options`. `SegmentedControl` takes `label`, `options`, `value`, and `onValueChange`, using native radio keyboard behavior. Options have `{ value, label, disabled? }`; segmented options also support `count`.

`EntitySelect` takes the same string option values and `onValueChange`, with `loading`, `error`, and `placeholder` states. Load records in the consuming feature. `CheckboxField` accepts native checkbox props plus `label` and `description`.

## Tables

```tsx
<DataTable
  label="Asset inventory"
  rows={assets}
  getRowId={asset => asset.id}
  columns={[
    { id: 'name', header: 'Equipment', sortKey: 'name', render: asset => asset.name },
    { id: 'status', header: 'Status', render: asset => <StatusBadge>{asset.status}</StatusBadge> },
  ]}
  selectedIds={selectedIds}
  onSelectionChange={setSelectedIds}
  sort={sort}
  onSortChange={setSort}
  loading={loading}
  error={error}
/>
<Pagination page={page} pageSize={pageSize} total={total}
  onPageChange={setPage} onPageSizeChange={setPageSize} />
```

IDs must be stable and unique. Selection preserves IDs from other pages; select-all applies to visible rows. Sorting emits a key and direction; the parent sorts data or fetches a sorted page. Pagination uses one-based page numbers and resets to page 1 when page size changes. Tables provide horizontal overflow, loading, error, and empty feedback. Compose row actions using `RowActions` and buttons.

## Dialogs and drawers

```tsx
<ConfirmationDialog open={confirming} onClose={() => setConfirming(false)}
  title="Retire asset" confirmLabel="Retire asset" destructive busy={saving}
  onConfirm={retireAsset}>
  <AssetReference name={asset.name} identifier={asset.id} />
</ConfirmationDialog>

<Drawer open={editing} onClose={() => setEditing(false)} title="Edit access"
  footer={<Button onClick={saveAccess}>Save access</Button>}>
  {/* Form fields */}
</Drawer>
```

Native `<dialog>.showModal()` supplies browser focus containment, background inertness, and focus restoration. Escape, close controls, and backdrop clicks request `onClose`; the owner updates `open`. Set `closeOnBackdrop={false}` when needed. `busy` prevents dismissal. Confirmation callbacks do not close automatically, allowing failed requests to remain visible. Prefer one open overlay at a time. Modal and drawer bodies support scrolling on small screens.

## Shell

```tsx
<AppShell
  navigation={close => <SidebarNavigation brand="FleetOps" items={navigation}
    onNavigate={close} footer={<SystemStatusPanel connected={connected} latency={latency} />} />}
  header={<AppHeader title="FleetOps" environment="PROD" actions={<UserIdentity name={user.name} />} />}
>
  <Outlet />
</AppShell>
```

Use the shell inside a React Router provider. Navigation items contain `{ to, label, icon?, end? }`; pass icons for the compact tablet rail. The shell offers mobile disclosure, a compact tablet rail, and expanded desktop navigation. It includes a skip link. `RoleSwitcher` emits the selected role; consuming features enforce authorization and update the authenticated session.

## Display and fleet widgets

- Badge and notice tones: `neutral`, `success`, `warning`, `danger`, `info`. Status badges support `dot={false}` and `live`. Priority values: `critical`, `high`, `medium`, `low`.
- `PageHeader`: `title`, `description`, `eyebrow`, `metadata`, `actions`. `PanelHeader`: `title`, `icon`, `badge`, `actions`.
- `MetricCard`: `label`, `value`, `unit`, `icon`, `tone`, and children for breakdowns. `MetricStrip`: items with `id`, `label`, `value`, optional `detail` and `icon`.
- `UserIdentity`: `name`, optional `subtitle` and `avatarUrl`. `EntitySummaryCell`: `title`, `subtitle`, `icon`.
- `TimestampDisplay`: `date`, optional `detail`, `locale`, and Intl date/time `options`. Supply locale/options for consistent formatting across clients. `IdentifierTag` displays a selectable identifier. `DetailList` takes `{ id, label, value }` items.
- `Toast`: `open`, `title`, children, `tone`, `onDismiss`. Keep it mounted so its live region can announce changes. Notification lifetime belongs to the owner.
- `MaintenanceQueueCard`: `name`, `assetTag`, `location`, `status`, `workOrder`, optional `onReturnToService`, `busy`, `disabled`.
- `CameraPreviewCard`: `title`, `cameraId`, `imageUrl`, `status` (`online`, `standby`, `offline`), `caption`.
- `SparklineMetric`: `label`, `value`, numeric `data`; includes a text alternative and handles empty/constant series.
- `WorkflowStepper`: `{ id, label }` steps and `currentId`; provides current/completed semantics.
- `CompletionChecklist`: `{ id, label, description?, required? }` items, `checkedIds`, `onChange`, optional `disabled` and `label`.
- `RoleOptionCard`: shared radio `name`, `value`, `label`, `description`, `icon`, `checked`, `onChange`, `disabled`.
- `AccountStateToggle`: `checked`, `onChange`, `disabled`, `label`, `description`. The owner performs the account update and token revocation.

Existing feature pages remain in place. Adopt these components as those pages are implemented; the library does not change backend contracts or replace feature logic.
