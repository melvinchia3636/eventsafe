import { DocRow } from "./common";
import { Company } from "./company";
import { DemoClock } from "./time";
import { OrgChecklistItem } from "./checklist";
import type { SeedState } from "./state";
import { OrgEvent } from "./event";
import { ChecklistAssignment, ReviewChecklistItem } from "./review";
import { AuditEntry } from "./audit";
import { WorkflowOutcome } from "./outcome";

export class ApplicationInput {
  name!: string;
  description!: string;
  type!: string;
  date!: string;
  jur!: string;
  submittedBy!: string;
  company!: Company;
  documents!: DocRow[];

  constructor(init: any) {
    Object.assign(this, init);
    delete (this as { assignee?: unknown }).assignee;
    this.company =
      init.company instanceof Company
        ? init.company
        : new Company({ name: init.company?.name ?? init.company });
    this.documents = init.documents.map((doc: any) => new DocRow(doc));
  }
}


export class EventApplication {
  id!: string;
  type!: string;
  name!: string;
  company!: Company;
  jur!: string;
  submittedAt!: string;
  docs!: number;
  stage!: "NEW" | "ASSIGNING" | "AWAITING" | "PUBLISHED";
  completedAt?: string;
  checklistVersion?: string;
  by!: string;
  when!: string;
  details!: [string, string][];
  selectedChecklistName!: string;
  crc!: OrgChecklistItem[];

  constructor(init: any) {
    Object.assign(this, init);
    delete (this as { assignee?: unknown }).assignee;
    this.company =
      init.company instanceof Company
        ? init.company
        : new Company({ name: init.company?.name ?? init.company });
    this.details = init.details ?? [];
    this.crc = (init.crc ?? []).map((row: any) => new OrgChecklistItem(row));
  }

  static addCustomRisk({
    state,
    applicationId,
    text,
    fieldType,
    helpText,
    required,
    weight,
    reason,
    options,
  }: {
    state: SeedState;
    applicationId: string;
    text: string;
    fieldType: string;
    helpText?: string;
    required: boolean;
    weight: number;
    reason: string;
    options?: string[];
  }): SeedState {
    return {
      ...state,
      apps: state.apps.map((app) => {
        if (app.id !== applicationId) return app;
        const next = app.crc.reduce((max, item) => {
          const value = Number(item.id.match(/CRC-(\d+)/)?.[1] ?? 0);
          return Math.max(max, value);
        }, 0) + 1;
        const id = `CRC-${next}`;
        return new EventApplication({
          ...app,
          crc: [
            ...app.crc,
            new OrgChecklistItem({
              id,
              type: fieldType,
              code: id,
              text,
              help: helpText,
              req: required,
              weight,
              reason,
              options,
              state: "NOT_CONFIRMED",
            }),
          ],
        });
      }),
    };
  }

  static selectChecklist({
    state,
    applicationId,
    checklistName,
  }: {
    state: SeedState;
    applicationId: string;
    checklistName: string;
  }): SeedState {
    return {
      ...state,
      apps: state.apps.map((app) =>
        app.id === applicationId
          ? new EventApplication({ ...app, selectedChecklistName: checklistName })
          : app,
      ),
    };
  }

  get waitingHours(): number {
    return DemoClock.hoursSince(this.submittedAt);
  }

  get completionHours(): number | null {
    return this.completedAt
      ? DemoClock.hoursBetween(this.submittedAt, this.completedAt)
      : null;
  }

  markPublished(checklistVersion: string): EventApplication {
    return new EventApplication({
      ...this,
      stage: "PUBLISHED",
      completedAt: DemoClock.nowStamp(),
      checklistVersion,
    });
  }

  reopenForAssignment(): EventApplication {
    return new EventApplication({
      ...this,
      stage: "ASSIGNING",
    });
  }

  static assignChecklist({
    state,
    applicationId: id,
    submittedBy,
  }: {
    state: SeedState;
    applicationId: string;
    submittedBy: string;
  }): WorkflowOutcome {
    const stamp = DemoClock.nowStamp();
    const app = state.apps.find((row) => row.id === id);
    if (!app) {
      return new WorkflowOutcome({
        state,
        message: `${id} sent to the Compliance Officer for approval`,
        variant: "success",
      });
    }

    const detail = app;
    const checklistName = detail.selectedChecklistName;
    const checklistVersion =
      state.checklists.find((checklist) => checklist.name === checklistName)
        ?.effectiveVersion?.ver ?? "v1.0";
    const eventDate = detail.details
      .find(([label]) => label === "Date and time")?.[1]
      ?.split(",")[0];
    const customItems: ReviewChecklistItem[] = detail.crc.map(
      (item) =>
        new ReviewChecklistItem({
          id: item.id,
          type: item.type,
          code: item.id,
          text: item.text,
          help: item.help,
          req: item.req,
          weight: item.weight,
          reason: item.reason,
          options: item.options,
        }),
    );
    const assignment = new ChecklistAssignment({
      id: `asg-${Date.now()}`,
      appId: app.id,
      eventDate,
      checklistName,
      checklistVersion,
      submittedBy,
      submittedAt: stamp,
      status: "PENDING",
      customItems,
    });
    const alreadyPending = state.checklistAssignments.some(
      (row) => row.appId === app.id && row.status === "PENDING",
    );

    return new WorkflowOutcome({
      state: {
        ...state,
        apps: state.apps.map((row) =>
          row.id === id
            ? new EventApplication({ ...row, stage: "AWAITING" })
            : row,
        ),
        checklistAssignments: alreadyPending
          ? state.checklistAssignments
          : [assignment, ...state.checklistAssignments],
      },
      message: `${id} sent to the Compliance Officer for approval`,
      variant: "success",
    });
  }

  static submitEventApplication({
    state,
    input,
  }: {
    state: SeedState;
    input: ApplicationInput;
  }): WorkflowOutcome {
    if (!input.documents.some((doc) => doc.documentType === "Event plan")) {
      return new WorkflowOutcome({
        state,
        message: "Application not submitted: attach the event plan",
        variant: "error",
      });
    }

    const stamp = DemoClock.nowStamp();
    const sequence = state.orgEvents.reduce((max, row) => {
      const value = Number(row.id.split("-").pop());
      return Number.isFinite(value) ? Math.max(max, value) : max;
    }, 0);
    const event = new OrgEvent({
      id: `EVT-2026-${String(sequence + 1).padStart(4, "0")}`,
      name: input.name,
      description: input.description,
      type: input.type,
      date: input.date,
      jur: input.jur,
      submittedBy: input.submittedBy,
      company: input.company,
      status: "SUBMITTED",
      documents: input.documents,
    });

    return new WorkflowOutcome({
      state: {
        ...state,
        orgEvents: [event, ...state.orgEvents],
        eventAuditLogs: {
          ...state.eventAuditLogs,
          [event.id]: [
            new AuditEntry({
              id: `audit-${event.id}`,
              at: stamp,
              actor: input.submittedBy,
              action: "Application submitted",
              detail: `${event.id} • ${input.name}`,
              kind: "SUBMIT",
            }),
          ],
        },
      },
      message:
        "Application submitted — the content team will assign a checklist",
      variant: "success",
    });
  }
}
