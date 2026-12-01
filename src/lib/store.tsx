import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { orgNowStamp } from "./org";
import {
  createSeed,
  USERS,
  type AppDetail,
  type AppRow,
  type Builder,
  type AuditEntry,
  type ChecklistAssignment,
  type ComplianceReview,
  type DocRow,
  type DraftItem,
  type OrgChecklist,
  type OrgChecklistItem,
  type OrgEvent,
  type ReviewItem,
  type Role,
  type SeedState,
  type Version,
} from "./data";

const STORAGE_KEY = "eventsafe-v2";

export type ToastVariant = "info" | "success" | "warning" | "error";

type Toast = { message: string; variant: ToastVariant } | null;

interface StoreValue extends SeedState {
  user: (typeof USERS)[Role] | null;
  toast: Toast;
  login: (email: string) => Role;
  logout: () => void;
  notify: (message: string, variant?: ToastVariant) => void;
  updateBuilder: (patch: Partial<Builder>) => void;
  selectItem: (id: string | null) => void;
  updateItem: (id: string, patch: Partial<DraftItem>) => void;
  addField: (type: string, sectionId?: string, index?: number) => void;
  moveItem: (id: string, toSectionId: string, index: number) => void;
  addSection: (name: string) => void;
  renameSection: (id: string, name: string) => void;
  moveSection: (id: string, toIndex: number) => void;
  removeSection: (id: string) => void;
  removeItem: (id: string) => void;
  saveDraft: () => void;
  submitBuilder: () => { ok: boolean; missing: number };
  assignApp: (id: string) => void;
  setChoice: (choice: string) => void;
  confirmOrgItem: (id: string, response: string) => void;
  approveReview: (id: string) => void;
  rejectReview: (id: string, reason: string) => void;
  approveAssignment: (id: string) => void;
  rejectAssignment: (id: string, reason: string) => void;
  verifyOrgItem: (eventId: string, itemId: string) => void;
  rejectOrgItem: (eventId: string, itemId: string, reason: string) => void;
  resolveAuditAlert: (id: string) => void;
  submitOrgApplication: (input: {
    name: string;
    description: string;
    type: string;
    date: string;
    jur: string;
    submittedBy: string;
    documents: DocRow[];
  }) => void;
  clearNotifications: () => void;
  allItems: () => DraftItem[];
  missingWeights: () => DraftItem[];
  versionsFor: (name: string) => Version[];
  checklists: () => {
    name: string;
    type: string;
    jur: string;
    ver: string;
    status: string;
    versionCount: number;
  }[];
}

const StoreContext = createContext<StoreValue | null>(null);

function allChecklistItems(checklist: OrgChecklist) {
  return [
    ...checklist.sections.flatMap((section) => section.items),
    ...checklist.customRiskItems,
  ];
}

function patchChecklistItem(
  checklist: OrgChecklist,
  itemId: string,
  patch: Partial<OrgChecklistItem>,
): OrgChecklist {
  return {
    ...checklist,
    sections: checklist.sections.map((section) => ({
      ...section,
      items: section.items.map((item) =>
        item.id === itemId ? { ...item, ...patch } : item,
      ),
    })),
    customRiskItems: checklist.customRiskItems.map((item) =>
      item.id === itemId ? { ...item, ...patch } : item,
    ),
  };
}

function certificateIdFor(reference: string) {
  return reference.replace(/^EVT-/, "CERT-");
}

function loadState(): SeedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SeedState;
      if (parsed && parsed.builder && parsed.versions) {
        const seed = createSeed();
        const known = new Set(parsed.versions.map((version) => version.id));
        const missing = seed.versions.filter((version) => !known.has(version.id));
        if (missing.length) parsed.versions = [...parsed.versions, ...missing];
        if (parsed.builder) {
          if (!parsed.builder.routeName) {
            parsed.builder.routeName = seed.builder.routeName;
          }
          parsed.builder.sections = parsed.builder.sections.map((section) => ({
            ...section,
            items: section.items.map((item) =>
              item.type === "CHECKBOX" ? { ...item, type: "YES/NO" } : item,
            ),
          }));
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
            const seeded = seed.orgEvents.find((row) => row.id === event.id);
            const digits = String((event as { appId?: string }).appId ?? "").replace(/\D/g, "");
            const reference =
              event.reference ??
              seeded?.reference ??
              (digits ? `EVT-2026-${digits.slice(-4).padStart(4, "0")}` : "EVT-2026-0000");
            const hasPlan = event.documents?.some((doc) =>
              doc.meta.startsWith("Event plan"),
            );
            const seededPlan = seeded?.documents?.find((doc) =>
              doc.meta.startsWith("Event plan"),
            );
            return {
              ...event,
              reference,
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
          const knownEvents = new Set(parsed.orgEvents.map((event) => event.id));
          parsed.orgEvents = [
            ...parsed.orgEvents,
            ...seed.orgEvents.filter((event) => !knownEvents.has(event.id)),
          ];
        }
        const mergeAuditLogs = (
          seedLogs: Record<string, AuditEntry[]>,
          savedLogs: Record<string, AuditEntry[]>,
        ) => {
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
        };
        parsed.eventAuditLogs = mergeAuditLogs(
          seed.eventAuditLogs,
          parsed.eventAuditLogs ?? {},
        );
        parsed.checklistAuditLogs = mergeAuditLogs(
          seed.checklistAuditLogs,
          parsed.checklistAuditLogs ?? {},
        );
        if (!parsed.complianceReviews) {
          parsed.complianceReviews = seed.complianceReviews;
        } else {
          const savedReviews = parsed.complianceReviews;
          const seededReviewIds = new Set(
            seed.complianceReviews.map((review) => review.id),
          );
          parsed.complianceReviews = [
            ...seed.complianceReviews.map((review) => {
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
          (row) => row.stage === "awaiting" && !assignedAppIds.has(row.id),
        )) {
          const suggestion = parsed.appDetail.suggestions.find(
            (row) =>
              row.id === parsed.appDetail.choice ||
              row.name === parsed.appDetail.choice,
          );
          const checklistName = suggestion?.name ?? parsed.appDetail.choice;
          const checklistVersion =
            parsed.versions.find(
              (version) =>
                version.name === checklistName &&
                version.status === "Effective",
            )?.ver ?? "v1.0";
          parsed.checklistAssignments.push({
            id: `asg-backfill-${app.id}`,
            appId: app.id,
            eventName: app.name,
            company: app.company,
            eventDate: parsed.appDetail.details
              .find(([label]) => label === "Date and time")?.[1]
              ?.split(",")[0],
            jur: app.jur,
            checklistName,
            checklistVersion,
            submittedBy: "Priya Lim",
            submittedAt: "5 Nov 2026, 13:40 MYT",
            waitingHours: app.wait,
            status: "pending",
            customItems: parsed.appDetail.crc.map((item) => ({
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
        const mergeChecklist = (seedChecklist: OrgChecklist) => {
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
          return {
            ...current,
            sections: [
              ...current.sections.map((section) => ({
                ...section,
                items: section.items.map(mergeItem),
              })),
              ...missingSections,
            ],
            customRiskItems: current.customRiskItems.map(mergeItem),
          };
        };
        const seedChecklists = seed.orgChecklists;
        parsed.orgChecklists = [
          ...seedChecklists.map(mergeChecklist),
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
  return createSeed();
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SeedState>(loadState);
  const [toast, setToast] = useState<Toast>(null);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const notify = useCallback(
    (message: string, variant: ToastVariant = "info") => {
      setToast({ message, variant });
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setToast(null), 3200);
    },
    [],
  );

  const login = useCallback((email: string) => {
    const normalised = email.trim().toLowerCase();
    const role: Role =
      normalised === USERS.org.email
        ? "org"
        : normalised === USERS.co.email
          ? "co"
          : "cs";
    setState((prev) => ({ ...prev, role }));
    return role;
  }, []);

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, role: null }));
  }, []);

  const updateBuilder = useCallback((patch: Partial<Builder>) => {
    setState((prev) => ({ ...prev, builder: { ...prev.builder, ...patch } }));
  }, []);

  const selectItem = useCallback((id: string | null) => {
    setState((prev) => ({ ...prev, builder: { ...prev.builder, selected: id } }));
  }, []);

  const updateItem = useCallback((id: string, patch: Partial<DraftItem>) => {
    setState((prev) => ({
      ...prev,
      builder: {
        ...prev.builder,
        sections: prev.builder.sections.map((section) => ({
          ...section,
          items: section.items.map((item) =>
            item.id === id ? { ...item, ...patch } : item,
          ),
        })),
      },
    }));
  }, []);

  const addField = useCallback((type: string, sectionId?: string, index?: number) => {
    setState((prev) => {
      if (prev.builder.status !== "DRAFT") return prev;
      const id = `i${Date.now()}`;
      const next: DraftItem = {
        id,
        type,
        text: "",
        help: "",
        req: true,
        weight: null,
        rule: "No",
        effect: "add full weight to risk score",
        cond: null,
      };
      const sections = prev.builder.sections.map((section) => ({
        ...section,
        items: [...section.items],
      }));
      const target = sectionId
        ? sections.find((section) => section.id === sectionId)
        : sections.find((section) =>
            section.items.some((item) => item.id === prev.builder.selected),
          ) ?? sections[sections.length - 1];
      if (!target) return prev;
      const selectedIndex = target.items.findIndex(
        (item) => item.id === prev.builder.selected,
      );
      const insertAt =
        typeof index === "number"
          ? Math.max(0, Math.min(index, target.items.length))
          : selectedIndex >= 0
            ? selectedIndex + 1
            : target.items.length;
      target.items.splice(insertAt, 0, next);
      return {
        ...prev,
        builder: { ...prev.builder, sections, selected: id },
      };
    });
  }, []);

  const moveItem = useCallback((id: string, toSectionId: string, index: number) => {
    setState((prev) => {
      if (prev.builder.status !== "DRAFT") return prev;
      let moving: DraftItem | null = null;
      let fromSectionId: string | null = null;
      let fromIndex = -1;
      for (const section of prev.builder.sections) {
        const found = section.items.findIndex((item) => item.id === id);
        if (found >= 0) {
          moving = section.items[found];
          fromSectionId = section.id;
          fromIndex = found;
          break;
        }
      }
      if (!moving) return prev;
      const sections = prev.builder.sections.map((section) => ({
        ...section,
        items: section.items.filter((item) => item.id !== id),
      }));
      const target = sections.find((section) => section.id === toSectionId);
      if (!target) return prev;
      let insertAt = Math.max(0, Math.min(index, target.items.length));
      if (fromSectionId === toSectionId && fromIndex >= 0 && fromIndex < index) {
        insertAt = Math.max(0, Math.min(index - 1, target.items.length));
      }
      target.items.splice(insertAt, 0, moving);
      return {
        ...prev,
        builder: { ...prev.builder, sections, selected: id },
      };
    });
  }, []);

  const addSection = useCallback((name: string) => {
    setState((prev) => {
      if (prev.builder.status !== "DRAFT") return prev;
      const id = `s${Date.now()}`;
      return {
        ...prev,
        builder: {
          ...prev.builder,
          sections: [
            ...prev.builder.sections,
            { id, name: name.trim() || "New section", items: [] },
          ],
        },
      };
    });
  }, []);

  const renameSection = useCallback((id: string, name: string) => {
    setState((prev) => ({
      ...prev,
      builder: {
        ...prev.builder,
        sections: prev.builder.sections.map((section) =>
          section.id === id ? { ...section, name } : section,
        ),
      },
    }));
  }, []);

  const moveSection = useCallback((id: string, toIndex: number) => {
    setState((prev) => {
      if (prev.builder.status !== "DRAFT") return prev;
      const from = prev.builder.sections.findIndex((section) => section.id === id);
      if (from < 0) return prev;
      const sections = [...prev.builder.sections];
      const [moving] = sections.splice(from, 1);
      const insertAt = from < toIndex ? toIndex - 1 : toIndex;
      sections.splice(Math.max(0, Math.min(insertAt, sections.length)), 0, moving);
      return { ...prev, builder: { ...prev.builder, sections } };
    });
  }, []);

  const removeSection = useCallback((id: string) => {
    setState((prev) => {
      if (prev.builder.status !== "DRAFT") return prev;
      const section = prev.builder.sections.find((item) => item.id === id);
      const clearsSelection = Boolean(
        section?.items.some((item) => item.id === prev.builder.selected),
      );
      return {
        ...prev,
        builder: {
          ...prev.builder,
          selected: clearsSelection ? null : prev.builder.selected,
          sections: prev.builder.sections.filter((item) => item.id !== id),
        },
      };
    });
  }, []);

  const removeItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      builder: {
        ...prev.builder,
        selected: prev.builder.selected === id ? null : prev.builder.selected,
        sections: prev.builder.sections.map((section) => ({
          ...section,
          items: section.items.filter((item) => item.id !== id),
        })),
      },
    }));
  }, []);

  const allItems = useCallback(
    () => state.builder.sections.flatMap((section) => section.items),
    [state.builder.sections],
  );

  const missingWeights = useCallback(
    () =>
      allItems().filter(
        (item) =>
          item.req &&
          (item.weight === null || Number.isNaN(Number(item.weight))),
      ),
    [allItems],
  );

  const saveDraft = useCallback(() => {
    notify(`Draft ${state.builder.version} saved`, "success");
  }, [notify, state.builder.version]);

  const submitBuilder = useCallback(() => {
    const missing = missingWeights();
    if (missing.length) {
      notify(
        `Submission blocked: ${missing.length} item${missing.length > 1 ? "s are" : " is"} missing a weight`,
        "error",
      );
      return { ok: false, missing: missing.length };
    }
    const stamp = orgNowStamp();
    setState((prev) => {
      const sections = prev.builder.sections.map((section) => ({
        id: section.id,
        name: section.name,
        items: section.items.map((item) => ({
          id: item.id,
          type: item.type,
          text: item.text,
          help: item.help,
          weight: item.weight ?? undefined,
          req: item.req,
        })),
      }));
      const existing = prev.complianceReviews.find(
        (review) =>
          review.name === prev.builder.name &&
          review.version === prev.builder.version,
      );
      const nextReview: ComplianceReview = {
        id: `cr-${Date.now()}`,
        name: prev.builder.name,
        type: prev.builder.eventType,
        jur: prev.builder.jur,
        version: prev.builder.version,
        scope: "All events of this type",
        summary: "Revision submitted for approval",
        changedItems: 0,
        submittedBy: "Priya Lim",
        submittedAt: stamp,
        waitingHours: 0,
        status: "pending",
        sections,
      };
      return {
        ...prev,
        builder: { ...prev.builder, status: "PENDING" },
        versions: prev.versions.map((version) =>
          version.name === prev.builder.name &&
          version.ver === prev.builder.version
            ? {
                ...version,
                status: "Pending approval",
                decision: `Submitted ${stamp}`,
              }
            : version,
        ),
        complianceReviews: existing
          ? prev.complianceReviews.map((review) =>
              review.id === existing.id
                ? {
                    ...review,
                    status: "pending",
                    decision: undefined,
                    submittedAt: stamp,
                    waitingHours: 0,
                    sections,
                  }
                : review,
            )
          : [nextReview, ...prev.complianceReviews],
        checklistAuditLogs: {
          ...prev.checklistAuditLogs,
          [prev.builder.name]: [
            ...(prev.checklistAuditLogs[prev.builder.name] ?? []),
            {
              id: `audit-${Date.now()}`,
              at: stamp,
              actor: "Priya Lim",
              action: `Version ${prev.builder.version} submitted for approval`,
              detail: "Sent to the Compliance Officer for review.",
              kind: "submit",
            },
          ],
        },
      };
    });
    notify(
      `${state.builder.version} submitted for compliance approval`,
      "success",
    );
    return { ok: true, missing: 0 };
  }, [missingWeights, notify, state.builder.version]);

  const assignApp = useCallback(
    (id: string) => {
      const stamp = orgNowStamp();
      setState((prev) => {
        const app = prev.apps.find((row) => row.id === id);
        if (!app) return prev;
        const suggestion = prev.appDetail.suggestions.find(
          (row) =>
            row.id === prev.appDetail.choice ||
            row.name === prev.appDetail.choice,
        );
        const checklistName = suggestion?.name ?? prev.appDetail.choice;
        const checklistVersion =
          prev.versions.find(
            (version) =>
              version.name === checklistName && version.status === "Effective",
          )?.ver ?? "v1.0";
        const eventDate = prev.appDetail.details
          .find(([label]) => label === "Date and time")?.[1]
          ?.split(",")[0];
        const customItems: ReviewItem[] = prev.appDetail.crc.map((item) => ({
          id: item.id,
          type: "YES/NO",
          code: item.id,
          text: item.text,
          weight: item.weight,
          reason: item.reason,
        }));
        const assignment: ChecklistAssignment = {
          id: `asg-${Date.now()}`,
          appId: app.id,
          eventName: app.name,
          company: app.company,
          eventDate,
          jur: app.jur,
          checklistName,
          checklistVersion,
          submittedBy: USERS.cs.name,
          submittedAt: stamp,
          waitingHours: 0,
          status: "pending",
          customItems,
        };
        const alreadyPending = prev.checklistAssignments.some(
          (row) => row.appId === app.id && row.status === "pending",
        );
        return {
          ...prev,
          apps: prev.apps.map((row) =>
            row.id === id
              ? { ...row, stage: "awaiting", assignee: "AR" }
              : row,
          ),
          checklistAssignments: alreadyPending
            ? prev.checklistAssignments
            : [assignment, ...prev.checklistAssignments],
        };
      });
      notify(`${id} sent to the Compliance Officer for approval`, "success");
    },
    [notify],
  );

  const setChoice = useCallback((choice: string) => {
    setState((prev) => ({
      ...prev,
      appDetail: { ...prev.appDetail, choice },
    }));
  }, []);

  const confirmOrgItem = useCallback(
    (id: string, response: string) => {
      const stamp = orgNowStamp();
      const sourceChecklist = state.orgChecklists.find((checklist) =>
        [
          ...checklist.sections.flatMap((section) => section.items),
          ...checklist.customRiskItems,
        ].some((item) => item.id === id),
      );
      const sourceItem = sourceChecklist
        ? [
            ...sourceChecklist.sections.flatMap((section) => section.items),
            ...sourceChecklist.customRiskItems,
          ].find((item) => item.id === id)
        : undefined;
      setState((prev) => ({
        ...prev,
        orgChecklists: prev.orgChecklists.map((checklist) => ({
          ...checklist,
          sections: checklist.sections.map((section) => ({
            ...section,
            items: section.items.map((item) =>
              item.id === id
                ? {
                    ...item,
                    state: "confirmed",
                    response,
                    confirmedBy: `D. Ong · ${stamp}`,
                    rejectedBy: undefined,
                    reason: undefined,
                  }
                : item,
            ),
          })),
          customRiskItems: checklist.customRiskItems.map((item) =>
            item.id === id
              ? {
                  ...item,
                  state: "confirmed",
                  response,
                  confirmedBy: `D. Ong · ${stamp}`,
                  rejectedBy: undefined,
                  reason: undefined,
                }
              : item,
          ),
        })),
        eventAuditLogs:
          sourceChecklist && sourceItem
            ? {
                ...prev.eventAuditLogs,
                [sourceChecklist.eventId]: [
                  ...(prev.eventAuditLogs[sourceChecklist.eventId] ?? []),
                  {
                    id: `audit-${Date.now()}`,
                    at: stamp,
                    actor: "Daniel Ong",
                    action:
                      sourceItem.state === "rejected"
                        ? "Rejected checklist item revised and confirmed"
                        : "Checklist item confirmed",
                    detail: sourceItem.text,
                    kind: "confirm",
                  },
                ],
              }
            : prev.eventAuditLogs,
      }));
      notify("Checklist item confirmed", "success");
    },
    [notify, state.orgChecklists],
  );

  const approveReview = useCallback(
    (id: string) => {
      const stamp = orgNowStamp();
      const review = state.complianceReviews.find((row) => row.id === id);
      if (!review) return;
      setState((prev) => {
        const superseded = prev.versions.filter(
          (version) =>
            version.name === review.name &&
            version.status === "Effective" &&
            version.ver !== review.version,
        );
        const versions = prev.versions.map((version) => {
          if (version.name !== review.name) return version;
          if (version.ver === review.version) {
            return {
              ...version,
              status: "Effective" as const,
              decision: `Approved · A. Rahman · ${stamp}`,
            };
          }
          if (version.status === "Effective") {
            return {
              ...version,
              status: "Superseded" as const,
              decision: `Superseded by ${review.version} · ${stamp}`,
            };
          }
          return version;
        });
        if (
          !versions.some(
            (version) =>
              version.name === review.name && version.ver === review.version,
          )
        ) {
          versions.push({
            id: `v-${Date.now()}`,
            name: review.name,
            type: review.type,
            jur: review.jur,
            ver: review.version,
            status: "Effective",
            decision: `Approved · A. Rahman · ${stamp}`,
          });
        }
        const entries: AuditEntry[] = [
          {
            id: `audit-${Date.now()}-approved`,
            at: stamp,
            actor: "A. Rahman",
            action: `Version ${review.version} approved`,
            detail: review.summary,
            kind: "approve",
          },
          {
            id: `audit-${Date.now()}-published`,
            at: stamp,
            actor: "A. Rahman",
            action: `Version ${review.version} published`,
            detail: "Effective version published to organizers.",
            kind: "publish",
          },
          ...superseded.map((version, index) => ({
            id: `audit-${Date.now()}-superseded-${index}`,
            at: stamp,
            actor: "EventSafe",
            action: `Version ${version.ver} superseded`,
            detail: `Replaced by ${review.version}.`,
            kind: "update" as const,
          })),
        ];
        return {
          ...prev,
          complianceReviews: prev.complianceReviews.map((row) =>
            row.id === id
              ? {
                  ...row,
                  status: "approved" as const,
                  decision: `Approved · A. Rahman · ${stamp}`,
                }
              : row,
          ),
          versions,
          builder:
            prev.builder.name === review.name &&
            prev.builder.version === review.version
              ? { ...prev.builder, status: "APPROVED" as const }
              : prev.builder,
          checklistAuditLogs: {
            ...prev.checklistAuditLogs,
            [review.name]: [
              ...(prev.checklistAuditLogs[review.name] ?? []),
              ...entries,
            ],
          },
          notifications: {
            ...prev.notifications,
            cs: [
              `A. Rahman approved “${review.name}” ${review.version}`,
              ...prev.notifications.cs,
            ],
            org: [
              `“${review.name}” ${review.version} is now effective`,
              ...prev.notifications.org,
            ],
          },
        };
      });
      notify(
        `Approved and published ${review.name} ${review.version}`,
        "success",
      );
    },
    [notify, state.complianceReviews],
  );

  const rejectReview = useCallback(
    (id: string, reason: string) => {
      const stamp = orgNowStamp();
      const review = state.complianceReviews.find((row) => row.id === id);
      if (!review) return;
      setState((prev) => ({
        ...prev,
        complianceReviews: prev.complianceReviews.map((row) =>
          row.id === id
            ? {
                ...row,
                status: "rejected" as const,
                decision: `Rejected · “${reason}”`,
              }
            : row,
        ),
        versions: prev.versions.map((version) =>
          version.name === review.name && version.ver === review.version
            ? {
                ...version,
                status: "Rejected" as const,
                decision: `Rejected · “${reason}”`,
              }
            : version,
        ),
        builder:
          prev.builder.name === review.name &&
          prev.builder.version === review.version
            ? { ...prev.builder, status: "DRAFT" as const }
            : prev.builder,
        checklistAuditLogs: {
          ...prev.checklistAuditLogs,
          [review.name]: [
            ...(prev.checklistAuditLogs[review.name] ?? []),
            {
              id: `audit-${Date.now()}`,
              at: stamp,
              actor: "A. Rahman",
              action: `Version ${review.version} rejected`,
              detail: reason,
              kind: "reject",
            },
          ],
        },
        notifications: {
          ...prev.notifications,
          cs: [
            `A. Rahman rejected “${review.name}” ${review.version} — revise required`,
            ...prev.notifications.cs,
          ],
        },
      }));
      notify(`Rejected ${review.name} ${review.version}`, "warning");
    },
    [notify, state.complianceReviews],
  );

  const approveAssignment = useCallback(
    (id: string) => {
      const stamp = orgNowStamp();
      const assignment = state.checklistAssignments.find((row) => row.id === id);
      if (!assignment) return;
      setState((prev) => ({
        ...prev,
        checklistAssignments: prev.checklistAssignments.map((row) =>
          row.id === id
            ? {
                ...row,
                status: "approved" as const,
                decision: `Approved · A. Rahman · ${stamp}`,
              }
            : row,
        ),
        apps: prev.apps.map((app) =>
          app.id === assignment.appId
            ? {
                ...app,
                stage: "published" as const,
                assignee: "AR",
                done: `Done · ${assignment.checklistName} ${assignment.checklistVersion}`,
              }
            : app,
        ),
        notifications: {
          ...prev.notifications,
          cs: [
            `A. Rahman approved the event checklist for ${assignment.eventName}`,
            ...prev.notifications.cs,
          ],
          org: [
            `A checklist was assigned to ${assignment.eventName}`,
            ...prev.notifications.org,
          ],
        },
      }));
      notify(
        `Event checklist approved for ${assignment.eventName}`,
        "success",
      );
    },
    [notify, state.checklistAssignments],
  );

  const rejectAssignment = useCallback(
    (id: string, reason: string) => {
      const stamp = orgNowStamp();
      const assignment = state.checklistAssignments.find((row) => row.id === id);
      if (!assignment) return;
      setState((prev) => ({
        ...prev,
        checklistAssignments: prev.checklistAssignments.map((row) =>
          row.id === id
            ? {
                ...row,
                status: "rejected" as const,
                decision: `Rejected · “${reason}” · ${stamp}`,
              }
            : row,
        ),
        apps: prev.apps.map((app) =>
          app.id === assignment.appId
            ? { ...app, stage: "assigning" as const, assignee: null }
            : app,
        ),
        notifications: {
          ...prev.notifications,
          cs: [
            `A. Rahman rejected the event checklist for ${assignment.eventName} — revise required`,
            ...prev.notifications.cs,
          ],
        },
      }));
      notify(
        `Event checklist rejected for ${assignment.eventName}`,
        "warning",
      );
    },
    [notify, state.checklistAssignments],
  );

  const verifyOrgItem = useCallback(
    (eventId: string, itemId: string) => {
      const stamp = orgNowStamp();
      setState((prev) => {
        const event = prev.orgEvents.find((row) => row.id === eventId);
        const checklist = prev.orgChecklists.find(
          (row) => row.eventId === eventId,
        );
        if (!event || !checklist) return prev;
        const source = allChecklistItems(checklist).find(
          (item) => item.id === itemId,
        );
        if (!source) return prev;
        const updated = patchChecklistItem(checklist, itemId, {
          state: "verified",
          verifiedBy: `A. Rahman · ${stamp}`,
          rejectedBy: undefined,
          reason: undefined,
        });
        const items = allChecklistItems(updated);
        const cleared = items.every((item) => item.state === "verified");
        const awaiting = items.every(
          (item) =>
            item.state !== "not-confirmed" && item.state !== "rejected",
        );
        const entries: AuditEntry[] = [
          {
            id: `audit-${Date.now()}-verified`,
            at: stamp,
            actor: "A. Rahman",
            action: "Checklist item verified",
            detail: source.text,
            kind: "verify",
          },
        ];
        if (cleared) {
          entries.push(
            {
              id: `audit-${Date.now()}-approved`,
              at: stamp,
              actor: "A. Rahman",
              action: "Checklist approved",
              detail: "All checklist items verified by compliance.",
              kind: "approve",
            },
            {
              id: `audit-${Date.now()}-certificate`,
              at: stamp,
              actor: "EventSafe",
              action: "Release certificate issued",
              detail: event.certificateId ?? certificateIdFor(event.reference),
              kind: "certificate",
            },
          );
        }
        return {
          ...prev,
          orgChecklists: prev.orgChecklists.map((row) =>
            row.eventId === eventId ? updated : row,
          ),
          orgEvents: prev.orgEvents.map((row) =>
            row.id === eventId
              ? {
                  ...row,
                  status: cleared
                    ? "cleared"
                    : awaiting
                      ? "awaiting-compliance"
                      : row.status,
                  ...(cleared
                    ? {
                        approvedAt: stamp,
                        approvedBy: "A. Rahman",
                        organizerSignedAt: row.organizerSignedAt ?? stamp,
                        certificateId:
                          row.certificateId ?? certificateIdFor(row.reference),
                      }
                    : {}),
                }
              : row,
          ),
          eventAuditLogs: {
            ...prev.eventAuditLogs,
            [eventId]: [
              ...(prev.eventAuditLogs[eventId] ?? []),
              ...entries,
            ],
          },
          notifications: {
            ...prev.notifications,
            org: [
              cleared
                ? `${event.name} is cleared for release`
                : `Compliance verified “${source.text}”`,
              ...prev.notifications.org,
            ],
          },
        };
      });
      notify(
        state.orgChecklists.some(
          (checklist) =>
            allChecklistItems(checklist).some((item) => item.id === itemId) &&
            allChecklistItems(checklist).every(
              (row) => row.id === itemId || row.state === "verified",
            ),
        )
          ? "Item verified — event cleared for release"
          : "Checklist item verified",
        "success",
      );
    },
    [notify, state.orgChecklists],
  );

  const rejectOrgItem = useCallback(
    (eventId: string, itemId: string, reason: string) => {
      const stamp = orgNowStamp();
      setState((prev) => {
        const event = prev.orgEvents.find((row) => row.id === eventId);
        const checklist = prev.orgChecklists.find(
          (row) => row.eventId === eventId,
        );
        if (!event || !checklist) return prev;
        const source = allChecklistItems(checklist).find(
          (item) => item.id === itemId,
        );
        if (!source) return prev;
        const updated = patchChecklistItem(checklist, itemId, {
          state: "rejected",
          rejectedBy: `A. Rahman · ${stamp}`,
          reason,
          verifiedBy: undefined,
        });
        return {
          ...prev,
          orgChecklists: prev.orgChecklists.map((row) =>
            row.eventId === eventId ? updated : row,
          ),
          orgEvents: prev.orgEvents.map((row) =>
            row.id === eventId && row.status !== "cleared"
              ? { ...row, status: "confirm-items" }
              : row,
          ),
          eventAuditLogs: {
            ...prev.eventAuditLogs,
            [eventId]: [
              ...(prev.eventAuditLogs[eventId] ?? []),
              {
                id: `audit-${Date.now()}-rejected`,
                at: stamp,
                actor: "A. Rahman",
                action: "Checklist item rejected",
                detail: `${source.text} — ${reason}`,
                kind: "reject",
              },
            ],
          },
          notifications: {
            ...prev.notifications,
            org: [
              `“${source.text}” was rejected — revise and resubmit`,
              ...prev.notifications.org,
            ],
          },
        };
      });
      notify("Checklist item rejected — organizer notified", "warning");
    },
    [notify],
  );

  const resolveAuditAlert = useCallback(
    (id: string) => {
      const stamp = orgNowStamp();
      setState((prev) => ({
        ...prev,
        auditAlerts: prev.auditAlerts.map((alert) =>
          alert.id === id ? { ...alert, resolvedAt: stamp } : alert,
        ),
      }));
      notify("Audit alert reviewed and closed", "success");
    },
    [notify],
  );

  const submitOrgApplication = useCallback(
    (input: {
      name: string;
      description: string;
      type: string;
      date: string;
      jur: string;
      submittedBy: string;
      documents: DocRow[];
    }) => {
      setState((prev) => {
        const sequence = prev.orgEvents.reduce((max, row) => {
          const value = Number(row.reference?.split("-").pop());
          return Number.isFinite(value) ? Math.max(max, value) : max;
        }, 0);
        const event: OrgEvent = {
          id: `org-${Date.now()}`,
          reference: `EVT-2026-${String(sequence + 1).padStart(4, "0")}`,
          name: input.name,
          description: input.description,
          type: input.type,
          date: input.date,
          jur: input.jur,
          submittedBy: input.submittedBy,
          status: "submitted",
          documents: input.documents,
        };
        return {
          ...prev,
          orgEvents: [event, ...prev.orgEvents],
          eventAuditLogs: {
            ...prev.eventAuditLogs,
            [event.id]: [
              {
                id: `audit-${event.id}`,
                at: orgNowStamp(),
                actor: input.submittedBy,
                action: "Application submitted",
                detail: `${event.reference} · ${input.name}`,
                kind: "submit",
              },
            ],
          },
        };
      });
      notify(
        "Application submitted — the content team will assign a checklist",
        "success",
      );
    },
    [notify],
  );

  const clearNotifications = useCallback(() => {
    setState((prev) =>
      prev.role
        ? {
            ...prev,
            notifications: { ...prev.notifications, [prev.role]: [] },
          }
        : prev,
    );
  }, []);

  const versionsFor = useCallback(
    (name: string) => state.versions.filter((version) => version.name === name),
    [state.versions],
  );

  const checklists = useCallback(() => {
    const grouped = new Map<
      string,
      {
        name: string;
        type: string;
        jur: string;
        ver: string;
        status: string;
        versionCount: number;
      }
    >();
    for (const version of state.versions) {
      const existing = grouped.get(version.name);
      if (!existing) {
        grouped.set(version.name, {
          name: version.name,
          type: version.type,
          jur: version.jur,
          ver: version.ver,
          status: version.status,
          versionCount: 1,
        });
        continue;
      }
      existing.versionCount += 1;
      if (version.status === "Effective") {
        existing.ver = version.ver;
        existing.status = version.status;
      }
    }
    return [...grouped.values()];
  }, [state.versions]);

  const user = state.role ? USERS[state.role] : null;

  const value = useMemo<StoreValue>(
    () => ({
      ...state,
      user,
      toast,
      login,
      logout,
      notify,
      updateBuilder,
      selectItem,
      updateItem,
      addField,
      moveItem,
      addSection,
      renameSection,
      moveSection,
      removeSection,
      removeItem,
      saveDraft,
      submitBuilder,
      assignApp,
      setChoice,
      confirmOrgItem,
      approveReview,
      rejectReview,
      approveAssignment,
      rejectAssignment,
      verifyOrgItem,
      rejectOrgItem,
      resolveAuditAlert,
      submitOrgApplication,
      clearNotifications,
      allItems,
      missingWeights,
      versionsFor,
      checklists,
    }),
    [
      state,
      user,
      toast,
      login,
      logout,
      notify,
      updateBuilder,
      selectItem,
      updateItem,
      addField,
      moveItem,
      addSection,
      renameSection,
      moveSection,
      removeSection,
      removeItem,
      saveDraft,
      submitBuilder,
      assignApp,
      setChoice,
      confirmOrgItem,
      approveReview,
      rejectReview,
      approveAssignment,
      rejectAssignment,
      verifyOrgItem,
      rejectOrgItem,
      resolveAuditAlert,
      submitOrgApplication,
      clearNotifications,
      allItems,
      missingWeights,
      versionsFor,
      checklists,
    ],
  );

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used inside StoreProvider");
  return context;
}

export type { AppDetail, AppRow, Builder, DraftItem, Role, Version };
