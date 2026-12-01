import { DocRow, Suggestion } from "./common";
import { Company } from "./company";
import { DemoClock } from "./time";
import { RiskItem } from "./checklist";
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
  submitted!: string;
  docs!: number;
  stage!: "NEW" | "ASSIGNING" | "AWAITING" | "PUBLISHED";
  assignee!: string | null;
  done?: string;
  by!: string;
  when!: string;
  details!: [string, string][];
  suggestions!: Suggestion[];
  choice!: string;
  crc!: RiskItem[];

  constructor(init: any) {
    Object.assign(this, init);
    this.company =
      init.company instanceof Company
        ? init.company
        : new Company({ name: init.company?.name ?? init.company });
    this.details = init.details ?? [];
    this.suggestions = (init.suggestions ?? []).map(
      (row: any) => new Suggestion(row),
    );
    this.crc = (init.crc ?? []).map((row: any) => new RiskItem(row));
  }

  static setChoice(state: SeedState, appId: string, choice: string): SeedState {
    return {
      ...state,
      apps: state.apps.map((app) =>
        app.id === appId ? new EventApplication({ ...app, choice }) : app,
      ),
    };
  }

  get waitingHours(): number {
    return DemoClock.hoursSince(this.submitted);
  }

  publish(assignee: string, done: string): EventApplication {
    return new EventApplication({
      ...this,
      stage: "PUBLISHED",
      assignee,
      done,
    });
  }

  reopenForAssignment(): EventApplication {
    return new EventApplication({
      ...this,
      stage: "ASSIGNING",
      assignee: null,
    });
  }

  static assignChecklist(
    state: SeedState,
    id: string,
    submittedBy: string,
    stamp: string,
  ): WorkflowOutcome {
    const app = state.apps.find((row) => row.id === id);
    if (!app) {
      return new WorkflowOutcome({
        state,
        message: `${id} sent to the Compliance Officer for approval`,
        variant: "success",
      });
    }

    const detail = app;
    const suggestion = detail.suggestions.find(
      (row) => row.id === detail.choice || row.name === detail.choice,
    );
    const checklistName = suggestion?.name ?? detail.choice;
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
          type: "YES/NO",
          code: item.id,
          text: item.text,
          weight: item.weight,
          reason: item.reason,
        }),
    );
    const assignment = new ChecklistAssignment({
      id: `asg-${Date.now()}`,
      appId: app.id,
      eventName: app.name,
      company: app.company,
      eventDate,
      jur: app.jur,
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
            ? new EventApplication({ ...row, stage: "AWAITING", assignee: "AR" })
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

  static submit(
    state: SeedState,
    input: ApplicationInput,
    stamp: string,
  ): WorkflowOutcome {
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
