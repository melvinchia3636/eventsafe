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

- `/cs` — event application queue (board and list views)
- `/cs/app/:id` — application detail (editable or read-only by stage)
- `/cs/checklists` — checklist list
- `/cs/checklists/:name` — checklist builder
- `/cs/checklists/:name/history` — version history
- `/org` — Event Organizer "My Events" dashboard
- `/org/events/:eventId` — event overview: application, submitted documents, checklist summary and tracker
- `/org/events/:eventId/checklist` — checklist tab: confirm checklist and custom risk items
- `/org/submit` — submit an event application (modal over the dashboard)
- `/org/checklists` — redirects to the assigned checklist tab
- `/co` — Compliance Officer workspace (scaffold)
- `/co/*` — Compliance sections (scaffold)

## Role architecture

All roles share one shell (`AppLayout`) and one role guard (`RoleGuard`). Role metadata — display name, base path, navigation items and planned capabilities — lives in `src/lib/roles.ts`, so a new role is added by extending `ROLES` and wiring its routes; the sidebar, redirects and placeholders pick it up automatically.

Role-owned screens live in feature folders:

```text
src/pages/content/      # Content Specialist screens
src/pages/organizer/    # Event Organizer screens
src/pages/RoleWorkspacePage.tsx  # shared scaffold for not-yet-built roles
```

`/cs` and `/org` are implemented; `/co` still renders the shared workspace scaffold for every sub-route.

## Notes

Prototype data is seeded in `src/lib/data.ts` and persisted to `localStorage` under `eventsafe-v2`. Domain data is currently shaped around the Content Specialist flow; when Organizer and Compliance flows are implemented, their collections should be added to `SeedState` alongside the existing application and checklist data.
