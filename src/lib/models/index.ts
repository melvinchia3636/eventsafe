import { EventApplication } from "./application";
import { Builder, Checklist, OrgChecklist } from "./checklist";
import { OrgEvent } from "./event";
import { AuditEntry, AuditAlert } from "./audit";
import { ChecklistAssignment, ChecklistReview } from "./review";
import { SeedState } from "./state";

export * from "./common";
export * from "./company";
export * from "./time";
export * from "./user";
export * from "./role";
export * from "./outcome";
export * from "./fieldType";
export * from "./compliance";
export * from "./application";
export * from "./event";
export * from "./checklist";
export * from "./review";
export * from "./audit";
export * from "./state";

export class SeedStateFactory {
  static hydrate(state: any): SeedState {
    const { versions, ...rest } = state;
    return new SeedState({
        ...rest,
        checklists: state.checklists
          ? state.checklists.map((row: any) => new Checklist(row))
          : Checklist.fromVersions(versions ?? []),
        apps: state.apps.map((row: any) => new EventApplication(row)),
        builder: new Builder(state.builder),
        orgEvents: state.orgEvents.map((row: any) => new OrgEvent(row)),
        orgChecklists: state.orgChecklists.map((row: any) => new OrgChecklist(row)),
        submittedChecklists: Object.fromEntries(
          Object.entries(state.submittedChecklists).map(([key, value]: any) => [
            key,
            new OrgChecklist(value),
          ]),
        ),
        eventAuditLogs: Object.fromEntries(
          Object.entries(state.eventAuditLogs).map(([key, value]: any) => [
            key,
            value.map((entry: any) => new AuditEntry(entry)),
          ]),
        ),
        checklistAuditLogs: Object.fromEntries(
          Object.entries(state.checklistAuditLogs).map(([key, value]: any) => [
            key,
            value.map((entry: any) => new AuditEntry(entry)),
          ]),
        ),
        checklistReviews: state.checklistReviews.map((row: any) => new ChecklistReview(row),
        ),
        checklistAssignments: state.checklistAssignments.map((row: any) => new ChecklistAssignment(row),
        ),
        auditAlerts: state.auditAlerts.map((row: any) => new AuditAlert(row)),
      });
  }
}
