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

The Content Specialist and Event Organizer workflows are implemented end to end. The Compliance Officer account lands in a scaffolded role workspace that describes its planned capabilities inside the same shell.

## Routes

URLs carry no role prefix. The app mounts the route table for the signed-in role at the root.

- `/login` — sign in
- `/` — role home: Content Specialist queue, Organizer My Events (board or list), or Compliance workspace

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

Legacy `/cs/*`, `/org/*` and `/co/*` URLs redirect to their root equivalents.

## Role architecture

All roles share one shell (`AppLayout`). Role metadata — display name, navigation items and planned capabilities — lives in `src/lib/roles.ts`. `App.tsx` mounts only the route table for the signed-in role at the root, so each role gets the routes it is allowed to use without URL prefixes. Adding a role means extending `ROLES` and adding its route branch; the sidebar and redirects pick it up automatically.

Role-owned screens live in feature folders:

```text
src/pages/content/      # Content Specialist screens
src/pages/organizer/    # Event Organizer screens
src/pages/RoleWorkspacePage.tsx  # shared scaffold for not-yet-built roles
```

Content Specialist and Event Organizer routes are implemented; Compliance still renders the shared workspace scaffold for every sub-route.

## Notes

Prototype data is seeded in `src/lib/data.ts` and persisted to `localStorage` under `eventsafe-v2`. `SeedState` currently holds the Content Specialist application/checklist collections and the Event Organizer events and per-event checklist collection; add Compliance collections alongside them when that workflow is implemented.
