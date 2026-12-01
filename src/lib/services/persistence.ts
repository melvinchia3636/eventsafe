// @ts-nocheck
import { SeedFactory } from "../data";
import type { AuditEntry, OrgChecklistItem, SeedState } from "../models";
import { Checklist, OrgChecklist } from "../models";

export class StatePersistenceService {
  static readonly STORAGE_KEY = "eventsafe-v2";

  static load(): SeedState {
    try {
      const raw = localStorage.getItem(StatePersistenceService.STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as any;
        if (parsed && parsed.builder && (parsed.checklists || parsed.versions)) {
          const seed = SeedFactory.create();
          const eventIdMap = new Map<string, string>();
          for (const event of parsed.orgEvents ?? []) {
            const nextId = event.reference ?? event.id;
            if (event.id && nextId && event.id !== nextId) {
              eventIdMap.set(event.id, nextId);
            }
            event.id = nextId;
            delete event.reference;
          }
          if (eventIdMap.size) {
            parsed.orgChecklists = (parsed.orgChecklists ?? []).map((checklist) => ({
              ...checklist,
              eventId: eventIdMap.get(checklist.eventId) ?? checklist.eventId,
            }));
            const logs = { ...parsed.eventAuditLogs };
            for (const [oldId, nextId] of eventIdMap) {
              if (logs[oldId]) {
                logs[nextId] = logs[oldId];
                delete logs[oldId];
              }
            }
            parsed.eventAuditLogs = logs;
            const submitted = { ...parsed.submittedChecklists };
            for (const [oldId, nextId] of eventIdMap) {
              if (submitted[oldId]) {
                submitted[nextId] = submitted[oldId];
                delete submitted[oldId];
              }
            }
            parsed.submittedChecklists = submitted;
          }
          if (!parsed.checklists) {
            parsed.checklists = Checklist.fromVersions(parsed.versions ?? []);
            delete parsed.versions;
          }
          parsed.checklists = parsed.checklists.map((checklist) => {
            const seeded = seed.checklists.find(
              (row) => row.name === checklist.name,
            );
            if (!seeded) return checklist;
            const known = new Set(
              checklist.versions.map((version) => version.id),
            );
            const missing = seeded.versions.filter(
              (version) => !known.has(version.id),
            );
            return {
              ...checklist,
              type: checklist.type ?? seeded.type,
              jur: checklist.jur ?? seeded.jur,
              versions: [...checklist.versions, ...missing],
            };
          });
          for (const checklist of seed.checklists) {
            if (
              !parsed.checklists.some((row) => row.name === checklist.name)
            ) {
              parsed.checklists.push(checklist);
            }
          }
          if (parsed.builder) {
            parsed.builder.sections = parsed.builder.sections.map(
              (section) => ({
                ...section,
                items: section.items.map((item) =>
                  item.type === "CHECKBOX" ? { ...item, type: "YES/NO" } : item,
                ),
              }),
            );
          }
          if (parsed.apps) {
            parsed.apps = parsed.apps.map((app) => {
              if (app.id.startsWith("EVT-")) return app;
              const digits = app.id.replace(/\D/g, "");
              const suffix = digits.slice(-2);
              const next = { ...app } as typeof app & { eventId?: string };
              delete next.eventId;
              next.id = `EVT-2026-${String(Number(suffix)).padStart(4, "0")}`;
              return next;
            });
          }
          if (!parsed.orgEvents) {
            parsed.orgEvents = seed.orgEvents;
          } else {
            parsed.orgEvents = parsed.orgEvents.map((event) => {
              const eventId = event.id as string;
              const seeded = seed.orgEvents.find((row) => row.id === eventId);
              const digits = String(
                (event as { appId?: string }).appId ?? "",
              ).replace(/\D/g, "");
              const nextId =
                eventId ??
                (digits
                  ? `EVT-2026-${digits.slice(-4).padStart(4, "0")}`
                  : "EVT-2026-0000");
              const hasPlan = event.documents?.some((doc) =>
                doc.meta.startsWith("Event plan"),
              );
              const seededPlan = seeded?.documents?.find((doc) =>
                doc.meta.startsWith("Event plan"),
              );
              return {
                ...event,
                id: nextId,
                company:
                  event.company ??
                  seeded?.company ??
                  "Pace Events Sdn Bhd",
                ...(seeded?.description && !event.description
                  ? { description: seeded.description }
                  : {}),
                ...(seeded?.type && !event.type ? { type: seeded.type } : {}),
                ...(seeded?.approvedAt && !event.approvedAt
                  ? {
                      approvedAt: seeded.approvedAt,
                      approvedBy: seeded.approvedBy,
                      organizerSignedAt: seeded.organizerSignedAt,
                      certificateId: seeded.certificateId,
                    }
                  : {}),
                ...(event.documents
                  ? hasPlan || !seededPlan
                    ? { documents: event.documents }
                    : { documents: [seededPlan, ...event.documents] }
                  : seeded?.documents
                    ? { documents: seeded.documents }
                    : {}),
              };
            });
            const knownEvents = new Set(
              parsed.orgEvents.map((event) => event.id),
            );
            parsed.orgEvents = [
              ...parsed.orgEvents,
              ...seed.orgEvents.filter((event) => !knownEvents.has(event.id)),
            ];
          }
          parsed.eventAuditLogs = StatePersistenceService.mergeAuditLogs(
            seed.eventAuditLogs,
            parsed.eventAuditLogs ?? {},
          );
          parsed.checklistAuditLogs = StatePersistenceService.mergeAuditLogs(
            seed.checklistAuditLogs,
            parsed.checklistAuditLogs ?? {},
          );
          if (!parsed.checklistReviews) {
            parsed.checklistReviews = seed.checklistReviews;
          } else {
            const savedReviews = parsed.checklistReviews;
            const seededReviewIds = new Set(
              seed.checklistReviews.map((review) => review.id),
            );
            parsed.checklistReviews = [
              ...seed.checklistReviews.map((review) => {
                const saved = savedReviews.find((row) => row.id === review.id);
                return saved
                  ? {
                      ...review,
                      status: saved.status,
                      decision: saved.decision,
                    }
                  : review;
              }),
              ...savedReviews.filter(
                (review) => !seededReviewIds.has(review.id),
              ),
            ];
          }
          if (!parsed.checklistAssignments) {
            parsed.checklistAssignments = seed.checklistAssignments;
          } else {
            const knownAssignments = new Set(
              parsed.checklistAssignments.map((assignment) => assignment.id),
            );
            parsed.checklistAssignments = [
              ...parsed.checklistAssignments,
              ...seed.checklistAssignments.filter(
                (assignment) => !knownAssignments.has(assignment.id),
              ),
            ];
          }
          const assignedAppIds = new Set(
            parsed.checklistAssignments.map((assignment) => assignment.appId),
          );
          for (const app of parsed.apps.filter(
            (row) => row.stage === "AWAITING" && !assignedAppIds.has(row.id),
          )) {
            const detail = app.details ? app : parsed.appDetail ?? app;
            const suggestions = detail.suggestions ?? [];
            const choice = detail.choice ?? "";
            const suggestion = suggestions.find(
              (row) => row.id === choice || row.name === choice,
            );
            const checklistName = suggestion?.name ?? choice;
            const checklistVersion =
              parsed.checklists.find(
                (checklist) => checklist.name === checklistName,
              )?.versions.find(
                (version) => version.status === "EFFECTIVE",
              )?.ver ?? "v1.0";
            parsed.checklistAssignments.push({
              id: `asg-backfill-${app.id}`,
              appId: app.id,
              eventDate: (detail.details ?? [])
                .find(([label]) => label === "Date and time")?.[1]
                ?.split(",")[0],
              checklistName,
              checklistVersion,
              submittedBy: "Priya Lim",
              submittedAt: "5 Nov 2026, 13:40 MYT",
              status: "PENDING",
              customItems: (detail.crc ?? []).map((item) => ({
                id: item.id,
                type: "YES/NO",
                code: item.id,
                text: item.text,
                weight: item.weight,
                reason: item.reason,
              })),
            });
          }
          parsed.auditAlerts = seed.auditAlerts;
          if (!parsed.submittedChecklists) {
            parsed.submittedChecklists = seed.submittedChecklists;
          } else {
            parsed.submittedChecklists = {
              ...seed.submittedChecklists,
              ...parsed.submittedChecklists,
            };
          }
          const legacyChecklist = (parsed as { orgChecklist?: OrgChecklist })
            .orgChecklist;
          const existingChecklists =
            parsed.orgChecklists ?? (legacyChecklist ? [legacyChecklist] : []);
          const seedChecklists = seed.orgChecklists;
          parsed.orgChecklists = [
            ...seedChecklists.map((seedChecklist) =>
              StatePersistenceService.mergeChecklist(
                seedChecklist,
                existingChecklists,
              ),
            ),
            ...existingChecklists.filter(
              (checklist) =>
                !seedChecklists.some(
                  (seeded) => seeded.eventId === checklist.eventId,
                ),
            ),
          ];
          delete (parsed as { orgChecklist?: OrgChecklist }).orgChecklist;
          return parsed;
        }
      }
    } catch {
      /* ignore corrupt state */
    }
    return SeedFactory.create();
  }

  static save(state: SeedState): void {
    localStorage.setItem(
      StatePersistenceService.STORAGE_KEY,
      JSON.stringify(state),
    );
  }

  private static mergeAuditLogs(
    seedLogs: Record<string, AuditEntry[]>,
    savedLogs: Record<string, AuditEntry[]>,
  ): Record<string, AuditEntry[]> {
    const merged: Record<string, AuditEntry[]> = {};
    const keys = new Set([...Object.keys(seedLogs), ...Object.keys(savedLogs)]);
    for (const key of keys) {
      const base = seedLogs[key] ?? [];
      merged[key] = [
        ...base,
        ...(savedLogs[key] ?? []).filter((entry) =>
          entry.id.startsWith("audit-"),
        ),
      ];
    }
    return merged;
  }

  private static mergeChecklist(
    seedChecklist: OrgChecklist,
    existingChecklists: OrgChecklist[],
  ): OrgChecklist {
    const current = existingChecklists.find(
      (checklist) => checklist.eventId === seedChecklist.eventId,
    );
    if (!current) return seedChecklist;
    const seedItems = new Map(
      [
        ...seedChecklist.sections.flatMap((section) => section.items),
        ...seedChecklist.customRiskItems,
      ].map((item) => [item.id, item]),
    );
    const mergeItem = (item: OrgChecklistItem) => {
      const base = seedItems.get(item.id);
      const text =
        base?.code && item.text.startsWith(`${base.code} `)
          ? base.text
          : item.text;
      const rawType = item.type ?? base?.type;
      return {
        ...(base ?? {}),
        ...item,
        text,
        type: rawType === "CHECKBOX" || !rawType ? "YES/NO" : rawType,
        options: item.options ?? base?.options,
      };
    };
    const knownSections = new Set(
      current.sections.map((section) => section.id),
    );
    const missingSections = seedChecklist.sections.filter(
      (section) => !knownSections.has(section.id),
    );
    return new OrgChecklist({
      ...current,
      sections: [
        ...current.sections.map((section) => ({
          ...section,
          items: section.items.map(mergeItem),
        })),
        ...missingSections,
      ],
      customRiskItems: current.customRiskItems.map(mergeItem),
    });
  }
}
