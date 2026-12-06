# Changelog

All notable changes to this prototype are documented here.
This project follows [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.8.0] - 2026-12-06

Sprint 6 — Domain refinement and checklist authoring polish.

### Added

- Shared item editor support for creating and customizing checklist items, including required-field markers.
- Yes/No checklist fields now render as a toggle switch with direct No/Yes selection.
- Compliance verification is grouped by event: officers open an event, verify items individually, or verify all confirmed items in one action.

### Changed

- Refactored the domain layer into OOP models with normalized seed data and React presenters.
- Bound the UI and store to the domain model, replacing the previous monolithic store.
- Migrated UI icons to Tabler.
- Removed the dedicated per-item verification page; verification now happens inside the event workspace.
- Updated the class, use-case and workflow diagrams to match the refactored domain and revised use cases.

### Fixed

- Rejection reasons are now included in notifications.

## [0.7.0] - 2026-12-01

Sprint 5 — Compliance Officer workflow.

### Added

- Compliance Officer workflow: Review Queues dashboard with checklist-template, event-checklist and event-item tabs.
- Event-specific checklist assignments and their custom risk items now require Compliance Officer approval before they are published to the organizer.
- Event checklist assignment review page with approve-and-assign or reject-with-reason actions; approval moves the application to Published and rejection returns it to the Content Specialist.
- Content Specialist “Submit for compliance approval” now creates a pending event checklist assignment from the selected checklist and custom risk items.
- Checklist version review page with approve-and-publish or reject-with-reason actions; approval supersedes the previous effective version and writes to the checklist audit trail.
- Event item verification page with verify or reject decisions; verifying the last outstanding item clears the event and issues its release certificate.
- Compliance audit trail page with selectable event and checklist trails, integrity alerts and live hash-chain status.
- Global header search across events, checklists, applications and organizers.
- Shared `StatCard` component used by the Content Specialist queue and Compliance dashboards.
- Shared `FieldTypeChip` component for field-type chips across checklist templates, event-specific checklists, version review and item verification.
- Shared `Pagination` component and `usePagination` hook applied to application, checklist, event, version-history, review-queue, audit-trail and audit-chain list views.
- Audit log tabs for organizer events and checklist details, grouped by event and checklist, with live entries for submissions and confirmations.
- Every checklist version has a full lifecycle audit trail: created, edited, submitted, reviewed, approved/published, rejected or superseded.
- Audit logs are ordered newest-first and presented as a tamper-evident hash chain with per-entry hashes and an integrity check.

### Changed

- Removed the redundant “What happens next” checklist footer; the actionable clearance status now sits above the checklist items.
- Review Queues presents checklist versions and event items as tabs rather than stacked sections.
- The checklist publication warning is now a dismissible alert on the Checklist versions tab.
- Required checklist items in version review use a red asterisk instead of a “Required” label.
- Checklist version reviews show only template items; custom risk items are reviewed with the event-specific checklist assignment.
- Removed the redundant “Proposed checklist” header from the version review; section and item counts now sit in the subtitle.
- Removed the redundant “Section •” prefix from builder section headers, keeping only the item count.
- Added a danger-ghost button variant with a red foreground and transparent background; the builder section delete icon uses it.
- Builder drag targets now accept only their matching payload, so sections can no longer be dropped into item rows.
- Builder items are draggable only from their grip handle; clicking the rest of the row opens the item editor.
- Section reordering now shows the same horizontal insertion line used by item drops.
- Removed the focus outline and ring from the builder danger-ghost delete control.
- Checklist item rows no longer show a focus outline, ring or selected border.
- Editing the checklist name no longer drops the builder into the read-only empty state; the builder route now uses a stable name.
- Removed the version/status chip beside the checklist title.
- Review checklist sections now match the builder styling, with separate bordered sections and the field-type badge above the item title.
- Assignment custom risk items use event-scoped CRC IDs, secondary small text and a right-aligned weight, matching checklist items.
- Moved the assigned checklist version from the section header to the checklist title.
- Event checklist and event item helper text now uses dismissible info alerts, matching the checklist versions tab.
- Added search and jurisdiction/type/event filters to all three Review Queues tabs.
- Replaced the Event items sort select with sortable table headers.
- Added sortable column headers to the Review Queues, Checklists, application list, organizer event list, audit trail and checklist version history tables.
- Removed the standalone Audit Reports page; each audit trail now exports its own CSV and integrity report.
- Moved the Verified badge beside the audit trail title and removed the duplicated event ID and trail-type badge from the header.
- Audit integrity starts at zero alerts in normal operation; the Audit Trail page shows a single all-chains-intact banner instead of repeated count cards.
- Audit Trail now follows the same list-to-detail flow as the other roles: a master list of event and checklist trails, then a dedicated trail page.
- Dashboard number cards no longer use square brackets.
- Audit trail hashing helpers moved to `src/lib/audit.ts` for reuse by reports.
- Widened the sidebar and added a live Review Queues count for the Compliance Officer.
- Removed the redundant Open action from audit trail rows; the trail name links to its detail page.
- Removed the redundant “N items shown” labels now that pagination reports the range and total.
- Removed the header role switcher; role changes happen through sign-in.
- Notifications can now be cleared for the signed-in role instead of always clearing the Content Specialist list.

## [0.6.0] - 2026-12-01

Sprint 4 — Event Organizer workflow.

### Added

- Content Specialist awaiting-compliance applications show the submitted checklist with progress and item sign-offs.
- Event Organizer events can carry a brief description, shown in the events table and event details.
- Shared `ChecklistProgressBar` used across organizer and content checklist views.
- Approval tab with a release certificate for cleared events, including sign-offs, checklist version, certificate ID and download/print actions.
- Shared `EventIdBadge` used for event references across organizer and content specialist screens.
- Event Organizer "My Events" dashboard with status, next actions and an application tracker.
- Submit-event-application modal with validation, required event plan and supporting documents.
- Rejected checklist items can be edited with their original control and resubmitted, clearing the rejection.
- Organizer checklists are stored per event; Waterfront 5K ships fully confirmed with partial compliance verification, and Kids Fun Run ships fully verified and cleared for release.
- Organizer event details page with Overview and Checklist tabs, application tracker, submitted documents and checklist progress.
- Organizer checklist confirmation flow for checklist and custom risk items, including progress and rejection states.
- Composite checklist progress bar showing verified, confirmed, rejected and unconfirmed items.
- Demo checklist includes every field type: yes/no, text, number, dropdown, file upload and map pin.
- Checklist items render field-type inputs (yes/no, number, text, dropdown, file, map pin); a response is required before an organizer can confirm.

### Changed

- Removed the Checkbox field type; boolean checklist items now use Yes/No, with existing data migrated.
- Removed role prefixes from URLs; the route table is resolved from the signed-in role, and legacy `/cs`, `/org`, `/co` links redirect to root routes.
- Organizer custom risk items show the scoped event CRC reference above the description, matching the Content Specialist view.
- Seeded additional organizer events and checklists so each board lane has multiple cards.
- Organizer My Events has Board and List views; the board groups events by Submitted, To confirm, Awaiting compliance and Cleared.
- Informational tips are shown at the top of the Checklists and My Events pages and can be dismissed.
- Organizer My Events list now uses the same status tabs, filter row, action buttons and info alert as the checklist list.
- Applications and organizer events share one `EVT-YYYY-####` event reference; the separate `APP-` application ID was removed.
- Introduced a central role registry (`src/lib/roles.ts`) for role metadata, navigation, home paths and planned capabilities.
- App shell, sidebar, redirects and document titles are now role-aware.
- Content Specialist screens moved under `src/pages/content/`; Organizer and Compliance Officer workspaces are scaffolded inside the shared shell.

## [0.5.0] - 2026-12-01

Sprint 3 — Queue and checklist workflows.

### Added

- Event application queue with board and list views, search and filters.
- Application detail page with editable and read-only states by pipeline stage.
- Manual checklist selector for applications with no suggested match.
- Checklist list with status tabs and deduplicated checklist counts.
- Checklist builder with sections, drag-and-drop, conditional items and a properties modal.
- Checklist version history with per-version status and decisions.
- Organizer and Compliance Officer empty-state screens.
- Project README and design diagrams.

### Changed

- Merged the “New application” and “Assigning checklist” queue lanes.
- Unified chip, tab count, back-link and footer styling across screens.
- Awaiting-approval and published applications are read-only.
- Custom risk item IDs are scoped by event ID.

### Fixed

- Dropdown values truncate with an ellipsis instead of overflowing.
- Required-item asterisks, error states and over-target indicators render in red.
- Sidebar keeps the Event Application item active on application detail pages.
- Checklist tab counts match the rows they show.

## [0.4.0] - 2026-12-01

Sprint 2 — Platform foundation.

### Added

- Seeded prototype data and a persisted global store (`localStorage`, `eventsafe-v2`).
- Application shell with routing, sidebar, header and role guards.
- Login with clickable demo accounts and a six-box one-time-code input.

## [0.3.0] - 2026-12-01

Sprint 1 — Foundation.

### Added

- Vite + React + TypeScript + Tailwind project scaffold.
- Shared UI library: alerts, buttons, chips, counts, tabs, modals, fields, toasts, tooltips, code input, status pills and empty states.
