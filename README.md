# EventSafe Prototype

A clickable prototype of **EventSafe**, a civic event-safety checklist platform. This build focuses on the **Content Specialist** workflow: triaging event applications, assigning checklists, editing checklist versions, and tracking compliance decisions.

## Stack

- Bun + Vite + React + TypeScript
- Tailwind CSS v4
- React Router
- Iconify (offline Lucide set)

## Getting started

```bash
bun install
bun run dev
```

Other scripts:

```bash
bun run build    # type-check + production build
bun run preview  # preview the production build
bun run lint     # oxlint
```

## Demo accounts

The login page lists the demo accounts; clicking one fills the form. Any password and any six-digit code are accepted.

| Role | Email |
| --- | --- |
| Content Specialist | priya.lim@civicagov.com |
| Event Organizer | daniel.ong@paceevents.com.my |
| Compliance Officer | aisha.rahman@civicagov.com |

The Content Specialist, Event Organizer and Compliance Officer workflows are implemented end to end.

## Routes

URLs carry no role prefix. The app mounts the route table for the signed-in role at the root.

- `/login` — sign in
- `/` — role home: Content Specialist queue, Organizer My Events (board or list), or Compliance Review Queues

Content Specialist:

- `/app/:id` — application detail (editable or read-only by stage)
- `/checklists` — checklist list
- `/checklists/:name` — checklist builder
- `/checklists/:name/history` — version history
- `/checklists/:name/audit` — checklist audit log

Event Organizer:

- `/events/:eventId` — event overview: application, submitted documents, checklist summary and tracker
- `/events/:eventId/checklist` — checklist tab: confirm checklist and custom risk items
- `/events/:eventId/approval` — release certificate for cleared events
- `/events/:eventId/audit` — event audit log
- `/submit` — submit an event application (modal over the dashboard)

Compliance Officer:

- `/` — Review Queues: checklist templates, event checklist assignments and confirmed event items awaiting decisions
- `/review/:reviewId` — checklist template version review with approve-and-publish or reject-with-reason actions
- `/assignment/:assignmentId` — event-specific checklist assignment review with approve-and-assign or reject-with-reason actions
- `/verify/:eventId/:itemId` — verify or reject one confirmed event checklist item
- `/audit` — audit trail master list of event and checklist trails
- `/audit/event/:eventId` — event audit trail detail
- `/audit/checklist/:name` — checklist audit trail detail
- `/audit/reports` — exportable decision, clearance, publication and integrity reports

Legacy `/cs/*`, `/org/*` and `/co/*` URLs redirect to their root equivalents.

## Role architecture

All roles share one shell (`AppLayout`). Role metadata — display name, navigation items and planned capabilities — lives in `src/lib/roles.ts`. `App.tsx` mounts only the route table for the signed-in role at the root, so each role gets the routes it is allowed to use without URL prefixes. Adding a role means extending `ROLES` and adding its route branch; the sidebar and redirects pick it up automatically.

Role-owned screens live in feature folders:

```text
src/pages/content/      # Content Specialist screens
src/pages/organizer/    # Event Organizer screens
src/pages/compliance/   # Compliance Officer screens
```

All three role route tables are implemented. `RoleWorkspacePage` remains as a fallback scaffold for roles added later.

## Notes

Prototype data is seeded in `src/lib/data.ts` and persisted to `localStorage` under `eventsafe-v2`. `SeedState` holds the Content Specialist application/checklist collections, the Event Organizer events and per-event checklists, and the Compliance review queue, audit logs and integrity alerts.
