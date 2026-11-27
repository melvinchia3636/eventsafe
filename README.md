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

Only the Content Specialist experience is implemented; Organizer and Compliance Officer accounts show an empty-state screen.

## Routes

- `/cs` — event application queue (board and list views)
- `/cs/app/:id` — application detail (editable or read-only by stage)
- `/cs/checklists` — checklist list
- `/cs/checklists/:name` — checklist builder
- `/cs/checklists/:name/history` — version history
- `/org`, `/co` — role empty states

## Notes

Prototype data is seeded in `src/lib/data.ts` and persisted to `localStorage` under `eventsafe-v2`.
