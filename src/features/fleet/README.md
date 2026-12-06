# Asset and work order previews

`FleetPreviewProvider` wraps the app through `AppProviders`. The asset and work order pages share its in-memory registry; changes survive route navigation and reset on reload. Totals and pagination reflect the loaded records, rather than the larger illustrative counts in the HTML mockups. Equipment names and serial numbers follow the asset catalog so both pages reference the same equipment.

`fleetPreview.ts` contains typed fixtures and the `applyFleetCommand` transition function. Every update to an existing record includes its selected ETag. Stale versions return an error and leave state intact. Production API integration can replace the provider's `execute` function while keeping the forms and page components.

Asset operations include registration, specification editing, maintenance transitions, return to service, retirement, history, selection, and CSV export. Retired records cannot be edited or used for new work orders. Active orders must be resolved before retirement; assets with any linked orders are retained rather than deleted. Export includes selected records, or the filtered inventory when nothing is selected.

Work orders follow Open → Assigned → InProgress → Completed. Open and Assigned orders can be cancelled. Assignment requires a technician; completion requires 20–4000 characters of diagnostic notes, both verification checks, and acknowledgement of the service-state notice. Completion stores a maintenance record without changing the linked asset's service state.

The work order route accepts `?create=true`, `?asset=<asset ID>`, `?assign=<work order ID>`, and `?order=<work order ID>`. Missing records from other mockup datasets receive an explanatory notice. The asset route accepts `?status=Operational`, `Maintenance`, or `Retired`.

These pages reuse the global FleetOps theme, app shell, table, pagination, form controls, badges, metric strip, workflow stepper, dialogs, drawer, checklist, and toast components. Page-specific layout rules live in `src/styles/fleet-operations.css`.

The technicians directory also uses this provider. Its fixtures include the five supplied directory records plus Elena Rostova from the existing work-order preview. Stable numeric technician IDs preserve assignments while the directory displays the supplied GUIDs. Edits and new technicians appear in work-order controls immediately. Availability is manual (`0` Available, `1` Unavailable): assignment, start, and completion do not change it. Technicians have no delete operation.

The technicians header includes a local preview role switcher. Supervisors can edit technicians; adding one requires the Administrator preview role, checked in both the page and transition function. These are preview controls, not server-side authorization. Technician forms validate required fields, 200-character names and specializations, 254-character emails, duplicate emails, and selected ETags. Layout rules are in `src/styles/technicians.css`.
