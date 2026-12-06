import { APPROVER, ChecklistItem, ChecklistSection } from "./common";
import { DemoClock } from "./time";
import { AuditEntry } from "./audit";
import { EventApplication } from "./application";
import { Builder, Checklist, ChecklistVersion } from "./checklist";
import { WorkflowOutcome } from "./outcome";
import type { SeedState } from "./state";

export class ReviewChecklistItem extends ChecklistItem {
  constructor(init: any) {
    super(init);
  }
}

export class ReviewChecklistSection extends ChecklistSection {
  items!: ReviewChecklistItem[];

  constructor(init: any) {
    super(init);
    this.items = init.items.map((item: any) => new ReviewChecklistItem(item));
  }
}

export class ChecklistAssignment {
  id!: string;
  appId!: string;
  eventDate?: string;
  checklistName!: string;
  checklistVersion!: string;
  submittedBy!: string;
  submittedAt!: string;
  status!: "PENDING" | "APPROVED" | "REJECTED";
  decision?: string;
  customItems!: ReviewChecklistItem[];

  constructor(init: any) {
    Object.assign(this, init);
    this.customItems = init.customItems.map((item: any) => new ReviewChecklistItem(item));
  }

  get waitingHours(): number {
    return DemoClock.hoursSince(this.submittedAt);
  }

  static approve({
    state,
    assignmentId: id,
  }: {
    state: SeedState;
    assignmentId: string;
  }): WorkflowOutcome | null {
    const stamp = DemoClock.nowStamp();
    const assignment = state.checklistAssignments.find((row) => row.id === id);
    if (!assignment) return null;
    const event = state.apps.find((row) => row.id === assignment.appId);
    const eventName = event?.name ?? assignment.appId;

    return new WorkflowOutcome({
      state: {
        ...state,
        checklistAssignments: state.checklistAssignments.map((row) =>
          row.id === id ? new ChecklistAssignment({
            ...row,
            status: "APPROVED",
            decision: `Approved • ${APPROVER} • ${stamp}`,
          }) : row,
        ),
        apps: state.apps.map((app) =>
          app.id === assignment.appId
            ? new EventApplication(app).markPublished(
                assignment.checklistVersion,
              )
            : app,
        ),
        notifications: {
          ...state.notifications,
          CONTENT_SPECIALIST: [
            `${APPROVER} approved the event checklist for ${eventName}`,
            ...state.notifications.CONTENT_SPECIALIST,
          ],
          EVENT_ORGANIZER: [
            `A checklist was assigned to ${eventName}`,
            ...state.notifications.EVENT_ORGANIZER,
          ],
        },
      },
      message: `Event checklist approved for ${eventName}`,
      variant: "success",
    });
  }

  static reject({
    state,
    assignmentId: id,
    reason,
  }: {
    state: SeedState;
    assignmentId: string;
    reason: string;
  }): WorkflowOutcome | null {
    const stamp = DemoClock.nowStamp();
    const assignment = state.checklistAssignments.find((row) => row.id === id);
    if (!assignment) return null;
    const event = state.apps.find((row) => row.id === assignment.appId);
    const eventName = event?.name ?? assignment.appId;

    return new WorkflowOutcome({
      state: {
        ...state,
        checklistAssignments: state.checklistAssignments.map((row) =>
          row.id === id
            ? new ChecklistAssignment({
                ...row,
                status: "REJECTED",
                decision: `Rejected • “${reason}” • ${stamp}`,
              })
            : row,
        ),
        apps: state.apps.map((app) =>
          app.id === assignment.appId ? new EventApplication(app).reopenForAssignment() : app,
        ),
        notifications: {
          ...state.notifications,
          CONTENT_SPECIALIST: [
            `${APPROVER} rejected the event checklist for ${eventName} — revise required`,
            ...state.notifications.CONTENT_SPECIALIST,
          ],
        },
      },
      message: `Event checklist rejected for ${eventName}`,
      variant: "warning",
    });
  }
}

export class ChecklistReview {
  id!: string;
  name!: string;
  version!: string;
  scope!: string;
  summary!: string;
  changedItems!: number;
  submittedBy!: string;
  submittedAt!: string;
  status!: "PENDING" | "APPROVED" | "REJECTED";
  decision?: string;

  constructor(init: any) {
    Object.assign(this, init);
  }

  get waitingHours(): number {
    return DemoClock.hoursSince(this.submittedAt);
  }

  static approve({
    state,
    reviewId: id,
  }: {
    state: SeedState;
    reviewId: string;
  }): WorkflowOutcome | null {
    const stamp = DemoClock.nowStamp();
    const review = state.checklistReviews.find((row) => row.id === id);
    if (!review) return null;

    const checklist = state.checklists.find((row) => row.name === review.name);
    const existing = checklist?.version(review.version);
    const superseded =
      checklist?.versions.filter(
        (version) =>
          version.status === "EFFECTIVE" && version.ver !== review.version,
      ) ?? [];
    const reviewVersion = checklist?.version(review.version);
    const target = new ChecklistVersion({
      id: existing?.id ?? `v-${Date.now()}`,
      ver: review.version,
      status: "EFFECTIVE",
      decision: `Approved • ${APPROVER} • ${stamp}`,
      sections: existing?.sections ?? reviewVersion?.sections ?? [],
    });
    const versions = (checklist?.versions ?? []).map((version) => {
      if (version.ver === review.version) return target;
      if (version.status === "EFFECTIVE") {
        return new ChecklistVersion({
          ...version,
          status: "SUPERSEDED",
          decision: `Superseded by ${review.version} • ${stamp}`,
        });
      }
      return version;
    });
    const checklists = checklist
      ? state.checklists.map((row) =>
          row.name === review.name
            ? new Checklist({ ...row, versions: existing ? versions : [...versions, target] })
            : row,
        )
      : [
          ...state.checklists,
          new Checklist({
            name: review.name,
            type: "",
            jur: "",
            versions: [target],
          }),
        ];
    const entries: AuditEntry[] = [
      new AuditEntry({
        id: `audit-${Date.now()}-approved`,
        at: stamp,
        actor: APPROVER,
        action: `Version ${review.version} approved`,
        detail: review.summary,
        kind: "APPROVE",
      }),
      new AuditEntry({
        id: `audit-${Date.now()}-published`,
        at: stamp,
        actor: APPROVER,
        action: `Version ${review.version} published`,
        detail: "Effective version published to organizers.",
        kind: "PUBLISH",
      }),
      ...superseded.map((version, index) =>
        new AuditEntry({
          id: `audit-${Date.now()}-superseded-${index}`,
          at: stamp,
          actor: "EventSafe",
          action: `Version ${version.ver} superseded`,
          detail: `Replaced by ${review.version}.`,
          kind: "UPDATE",
        }),
      ),
    ];

    return new WorkflowOutcome({
      state: {
        ...state,
        checklistReviews: state.checklistReviews.map((row) =>
          row.id === id ? new ChecklistReview({
            ...row,
            status: "APPROVED",
            decision: `Approved • ${APPROVER} • ${stamp}`,
          }) : row,
        ),
        checklists,
        builder:
          state.builder.name === review.name &&
          state.builder.version === review.version
            ? new Builder({ ...state.builder, status: "APPROVED" })
            : state.builder,
        checklistAuditLogs: {
          ...state.checklistAuditLogs,
          [review.name]: [
            ...(state.checklistAuditLogs[review.name] ?? []),
            ...entries,
          ],
        },
        notifications: {
          ...state.notifications,
          CONTENT_SPECIALIST: [
            `${APPROVER} approved “${review.name}” ${review.version}`,
            ...state.notifications.CONTENT_SPECIALIST,
          ],
          EVENT_ORGANIZER: [
            `“${review.name}” ${review.version} is now effective`,
            ...state.notifications.EVENT_ORGANIZER,
          ],
        },
      },
      message: `Approved and published ${review.name} ${review.version}`,
      variant: "success",
    });
  }

  static reject({
    state,
    reviewId: id,
    reason,
  }: {
    state: SeedState;
    reviewId: string;
    reason: string;
  }): WorkflowOutcome | null {
    const stamp = DemoClock.nowStamp();
    const review = state.checklistReviews.find((row) => row.id === id);
    if (!review) return null;

    return new WorkflowOutcome({
      state: {
        ...state,
        checklistReviews: state.checklistReviews.map((row) =>
          row.id === id ? new ChecklistReview({
            ...row,
            status: "REJECTED",
            decision: `Rejected • “${reason}”`,
          }) : row,
        ),
        checklists: state.checklists.map((checklist) => {
          if (checklist.name !== review.name) return checklist;
          const existing = checklist.version(review.version);
          return checklist.withVersion(
            new ChecklistVersion({
              id: existing?.id ?? `v-${Date.now()}`,
              ver: review.version,
              status: "REJECTED",
              decision: `Rejected • “${reason}”`,
              sections: existing?.sections ?? checklist?.version(review.version)?.sections ?? [],
            }),
          );
        }),
        builder:
          state.builder.name === review.name &&
          state.builder.version === review.version
            ? new Builder({ ...state.builder, status: "DRAFT" })
            : state.builder,
        checklistAuditLogs: {
          ...state.checklistAuditLogs,
          [review.name]: [
            ...(state.checklistAuditLogs[review.name] ?? []),
            new AuditEntry({
              id: `audit-${Date.now()}`,
              at: stamp,
              actor: APPROVER,
              action: `Version ${review.version} rejected`,
              detail: reason,
              kind: "REJECT",
            }),
          ],
        },
        notifications: {
          ...state.notifications,
          CONTENT_SPECIALIST: [
            `${APPROVER} rejected “${review.name}” ${review.version} — ${reason}`,
            ...state.notifications.CONTENT_SPECIALIST,
          ],
        },
      },
      message: `Rejected ${review.name} ${review.version}`,
      variant: "warning",
    });
  }
}
