import type { Role } from "../enums";
import { EventApplication } from "./application";
import { AuditEntry, AuditAlert } from "./audit";
import { Builder, Checklist, OrgChecklist } from "./checklist";
import { OrgEvent } from "./event";
import { ChecklistAssignment, ChecklistReview } from "./review";

export class SeedState {
  role!: Role | null;
  apps!: EventApplication[];
  builder!: Builder;
  checklists!: Checklist[];
  orgEvents!: OrgEvent[];
  orgChecklists!: OrgChecklist[];
  submittedChecklists!: Record<string, OrgChecklist>;
  eventAuditLogs!: Record<string, AuditEntry[]>;
  checklistAuditLogs!: Record<string, AuditEntry[]>;
  checklistReviews!: ChecklistReview[];
  checklistAssignments!: ChecklistAssignment[];
  auditAlerts!: AuditAlert[];
  notifications!: Record<Role, string[]>;

  constructor(init: any) {
    Object.assign(this, init);
  }

  static withNotification(
    state: SeedState,
    role: Role,
    message: string,
  ): Record<Role, string[]> {
    return {
      ...state.notifications,
      [role]: [message, ...state.notifications[role]],
    };
  }
}
