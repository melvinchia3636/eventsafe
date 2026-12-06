import { ChecklistItem, ChecklistSection } from "./common";
import { AuditEntry } from "./audit";
import { DemoClock } from "./time";
import { SubmitBuilderOutcome, WorkflowOutcome } from "./outcome";
import { ChecklistReview, ReviewChecklistSection } from "./review";
import { OrgEvent } from "./event";
import { SeedState } from "./state";

export class Condition {
  field!: string;
  op!: string;
  val!: string;

  constructor(init: any) {
    Object.assign(this, init);
  }
}

export class DraftItem extends ChecklistItem {
  rule!: string;
  effect!: string;
  cond!: Condition | null;

  constructor(init: any) {
    super(init);
    this.cond = init.cond ? new Condition(init.cond) : null;
  }

  static create(id: string, type: string): DraftItem {
    return new DraftItem({
      id,
      type,
      text: "",
      help: "",
      req: true,
      weight: null,
      rule: "No",
      effect: "add full weight to risk score",
      cond: null,
    });
  }
}

export class BuilderSection extends ChecklistSection {
  items!: DraftItem[];

  constructor(init: any) {
    super(init);
    this.items = init.items.map((item: any) => new DraftItem(item));
  }

  static updateItem({
    state,
    itemId: id,
    patch,
  }: {
    state: SeedState;
    itemId: string;
    patch: Partial<DraftItem>;
  }): SeedState {
    return {
      ...state,
      builder: new Builder({
        ...state.builder,
        sections: state.builder.sections.map((section) => ({
          ...section,
          items: section.items.map((item) =>
            item.id === id ? { ...item, ...patch } : item,
          ),
        })),
      }),
    };
  }

  static addField({
    state,
    fieldType: type,
    sectionId,
    index,
  }: {
    state: SeedState;
    fieldType: string;
    sectionId?: string;
    index?: number;
  }): SeedState {
    if (state.builder.status !== "DRAFT") return state;
    const id = `i${Date.now()}`;
    const next = DraftItem.create(id, type);
    const sections = state.builder.sections.map((section) => ({
      ...section,
      items: [...section.items],
    }));
    const target = sectionId
      ? sections.find((section) => section.id === sectionId)
      : sections[sections.length - 1];
    if (!target) return state;
    const insertAt =
      typeof index === "number"
        ? Math.max(0, Math.min(index, target.items.length))
        : target.items.length;
    target.items.splice(insertAt, 0, next);
    return {
      ...state,
      builder: new Builder({ ...state.builder, sections }),
    };
  }

  static moveItem({
    state,
    itemId: id,
    toSectionId,
    index,
  }: {
    state: SeedState;
    itemId: string;
    toSectionId: string;
    index: number;
  }): SeedState {
    if (state.builder.status !== "DRAFT") return state;
    let moving: DraftItem | null = null;
    let fromSectionId: string | null = null;
    let fromIndex = -1;
    for (const section of state.builder.sections) {
      const found = section.items.findIndex((item) => item.id === id);
      if (found >= 0) {
        moving = section.items[found];
        fromSectionId = section.id;
        fromIndex = found;
        break;
      }
    }
    if (!moving) return state;
    const sections = state.builder.sections.map((section) => ({
      ...section,
      items: section.items.filter((item) => item.id !== id),
    }));
    const target = sections.find((section) => section.id === toSectionId);
    if (!target) return state;
    let insertAt = Math.max(0, Math.min(index, target.items.length));
    if (fromSectionId === toSectionId && fromIndex >= 0 && fromIndex < index) {
      insertAt = Math.max(0, Math.min(index - 1, target.items.length));
    }
    target.items.splice(insertAt, 0, moving);
    return {
      ...state,
      builder: new Builder({ ...state.builder, sections }),
    };
  }

  static renameSection({
    state,
    sectionId: id,
    name,
  }: {
    state: SeedState;
    sectionId: string;
    name: string;
  }): SeedState {
    return {
      ...state,
      builder: new Builder({
        ...state.builder,
        sections: state.builder.sections.map((section) =>
          section.id === id ? { ...section, name } : section,
        ),
      }),
    };
  }

  static removeItem({
    state,
    itemId: id,
  }: {
    state: SeedState;
    itemId: string;
  }): SeedState {
    return {
      ...state,
      builder: new Builder({
        ...state.builder,
        sections: state.builder.sections.map((section) => ({
          ...section,
          items: section.items.filter((item) => item.id !== id),
        })),
      }),
    };
  }
}

export class Builder {
  name!: string;
  eventType!: string;
  jur!: string;
  version!: string;
  status!: "DRAFT" | "PENDING" | "APPROVED";
  sections!: BuilderSection[];

  constructor(init: any) {
    Object.assign(this, init);
    this.sections = init.sections.map(
      (section: any) => new BuilderSection(section),
    );
  }

  items(): DraftItem[] {
    return this.sections.flatMap((section) => section.items);
  }

  missingWeights(): DraftItem[] {
    return this.items().filter(
      (item) =>
        item.req && (item.weight === null || Number.isNaN(Number(item.weight))),
    );
  }

  reviewSections(): ReviewChecklistSection[] {
    return this.sections.map(
      (section: any) =>
        new ReviewChecklistSection({
          id: section.id,
          name: section.name,
          items: section.items.map((item: any) => ({
            id: item.id,
            type: item.type,
            text: item.text,
            help: item.help,
            weight: item.weight ?? undefined,
            req: item.req,
          })),
        }),
    );
  }

  static update({
    state,
    patch,
  }: {
    state: SeedState;
    patch: Partial<Builder>;
  }): SeedState {
    return { ...state, builder: new Builder({ ...state.builder, ...patch }) };
  }

  static addSection({
    state,
    name,
  }: {
    state: SeedState;
    name: string;
  }): SeedState {
    if (state.builder.status !== "DRAFT") return state;
    const id = `s${Date.now()}`;
    return {
      ...state,
      builder: new Builder({
        ...state.builder,
        sections: [
          ...state.builder.sections,
          { id, name: name.trim() || "New section", items: [] },
        ],
      }),
    };
  }

  static moveSection({
    state,
    sectionId: id,
    toIndex,
  }: {
    state: SeedState;
    sectionId: string;
    toIndex: number;
  }): SeedState {
    if (state.builder.status !== "DRAFT") return state;
    const from = state.builder.sections.findIndex(
      (section) => section.id === id,
    );
    if (from < 0) return state;
    const sections = [...state.builder.sections];
    const [moving] = sections.splice(from, 1);
    const insertAt = from < toIndex ? toIndex - 1 : toIndex;
    sections.splice(
      Math.max(0, Math.min(insertAt, sections.length)),
      0,
      moving,
    );
    return { ...state, builder: new Builder({ ...state.builder, sections }) };
  }

  static removeSection({
    state,
    sectionId: id,
  }: {
    state: SeedState;
    sectionId: string;
  }): SeedState {
    if (state.builder.status !== "DRAFT") return state;
    return {
      ...state,
      builder: new Builder({
        ...state.builder,
        sections: state.builder.sections.filter((item) => item.id !== id),
      }),
    };
  }

  static saveDraft(state: SeedState): WorkflowOutcome {
    return new WorkflowOutcome({
      state,
      message: `Draft ${state.builder.version} saved`,
      variant: "success",
    });
  }

  static submitForApproval({
    state,
    submittedBy,
  }: {
    state: SeedState;
    submittedBy: string;
  }): SubmitBuilderOutcome {
    const stamp = DemoClock.nowStamp();
    const missing = new Builder(state.builder).missingWeights();
    if (missing.length) {
      return new SubmitBuilderOutcome({
        state,
        message: `Submission blocked: ${missing.length} item${missing.length > 1 ? "s are" : " is"} missing a weight`,
        variant: "error",
        ok: false,
        missing: missing.length,
      });
    }

    const sections = new Builder(state.builder).reviewSections();
    const existing = state.checklistReviews.find(
      (review) =>
        review.name === state.builder.name &&
        review.version === state.builder.version,
    );
    const nextReview = new ChecklistReview({
      id: `cr-${Date.now()}`,
      name: state.builder.name,
      type: state.builder.eventType,
      jur: state.builder.jur,
      version: state.builder.version,
      scope: "All events of this type",
      summary: "Revision submitted for approval",
      changedItems: 0,
      submittedBy,
      submittedAt: stamp,
      status: "PENDING",
      sections,
    });
    const nextState: SeedState = {
      ...state,
      builder: new Builder({ ...state.builder, status: "PENDING" }),
      checklists: (() => {
        const checklist = state.checklists.find(
          (row) => row.name === state.builder.name,
        );
        const version = new ChecklistVersion({
          id:
            checklist?.version(state.builder.version)?.id ?? `v-${Date.now()}`,
          ver: state.builder.version,
          status: "PENDING_APPROVAL",
          decision: `Submitted ${stamp}`,
          sections,
        });
        return checklist
          ? state.checklists.map((row) =>
              row.name === checklist.name ? row.withVersion(version) : row,
            )
          : [
              ...state.checklists,
              new Checklist({
                name: state.builder.name,
                type: state.builder.eventType,
                jur: state.builder.jur,
                versions: [version],
              }),
            ];
      })(),
      checklistReviews: existing
        ? state.checklistReviews.map((review) =>
            review.id === existing.id
              ? new ChecklistReview({
                  ...review,
                  status: "PENDING",
                  decision: undefined,
                  submittedAt: stamp,
                  sections,
                })
              : review,
          )
        : [nextReview, ...state.checklistReviews],
      checklistAuditLogs: {
        ...state.checklistAuditLogs,
        [state.builder.name]: [
          ...(state.checklistAuditLogs[state.builder.name] ?? []),
          new AuditEntry({
            id: `audit-${Date.now()}`,
            at: stamp,
            actor: submittedBy,
            action: `Version ${state.builder.version} submitted for approval`,
            detail: "Sent to the Compliance Officer for review.",
            kind: "SUBMIT",
          }),
        ],
      },
    };
    return new SubmitBuilderOutcome({
      state: nextState,
      message: `${state.builder.version} submitted for compliance approval`,
      variant: "success",
      ok: true,
      missing: 0,
    });
  }
}

export class ChecklistVersion {
  id!: string;
  ver!: string;
  status!:
    | "DRAFT"
    | "EFFECTIVE"
    | "PENDING_APPROVAL"
    | "REJECTED"
    | "SUPERSEDED";
  decision!: string;
  sections!: ReviewChecklistSection[];

  constructor(init: any) {
    Object.assign(this, init);
    this.sections = (init.sections ?? []).map((section: any) =>
      section instanceof ReviewChecklistSection
        ? section
        : new ReviewChecklistSection(section),
    );
  }
}

export class OrgChecklistItem extends ChecklistItem {
  declare response?: string;
  state!: string;
  declare confirmedBy?: string;
  declare verifiedBy?: string;
  declare rejectedBy?: string;

  constructor(init: any) {
    super(init);
    this.state = init.state ?? "NOT_CONFIRMED";
  }

  confirm(actor: string): OrgChecklistItem {
    return new OrgChecklistItem({
      ...this,
      state: "CONFIRMED",
      confirmedBy: actor,
      rejectedBy: undefined,
      reason: undefined,
    });
  }

  verify(actor: string): OrgChecklistItem {
    return new OrgChecklistItem({
      ...this,
      state: "VERIFIED",
      verifiedBy: actor,
      rejectedBy: undefined,
      reason: undefined,
    });
  }

  reject(actor: string, reason: string): OrgChecklistItem {
    return new OrgChecklistItem({
      ...this,
      state: "REJECTED",
      rejectedBy: actor,
      reason,
      verifiedBy: undefined,
    });
  }
}

export class OrgChecklistSection extends ChecklistSection {
  items!: OrgChecklistItem[];

  constructor(init: any) {
    super(init);
    this.items = init.items.map((item: any) => new OrgChecklistItem(item));
  }
}

export class OrgChecklist {
  eventId!: string;
  checklistName!: string;
  version!: string;
  jur!: string;
  eventDate!: string;
  sections!: OrgChecklistSection[];
  customRiskItems!: OrgChecklistItem[];

  constructor(init: any) {
    Object.assign(this, init);
    this.sections = init.sections.map(
      (section: any) => new OrgChecklistSection(section),
    );
    this.customRiskItems = init.customRiskItems.map(
      (item: any) => new OrgChecklistItem(item),
    );
  }

  items(): OrgChecklistItem[] {
    return [
      ...this.sections.flatMap((section) => section.items),
      ...this.customRiskItems,
    ];
  }

  updateItem(itemId: string, patch: Partial<OrgChecklistItem>): OrgChecklist {
    return new OrgChecklist({
      ...this,
      sections: this.sections.map((section: any) => ({
        ...section,
        items: section.items.map((item: any) =>
          item.id === itemId ? { ...item, ...patch } : item,
        ),
      })),
      customRiskItems: this.customRiskItems.map((item: any) =>
        item.id === itemId ? { ...item, ...patch } : item,
      ),
    });
  }

  isCleared(): boolean {
    return this.items().every((item) => item.state === "VERIFIED");
  }

  isAwaitingCompliance(): boolean {
    return this.items().every(
      (item) => item.state !== "NOT_CONFIRMED" && item.state !== "REJECTED",
    );
  }

  static confirmItem({
    state,
    itemId: id,
    response,
  }: {
    state: SeedState;
    itemId: string;
    response: string;
  }): WorkflowOutcome {
    const stamp = DemoClock.nowStamp();
    const sourceChecklist = state.orgChecklists.find((checklist) =>
      checklist.items().some((item) => item.id === id),
    );
    const sourceItem = sourceChecklist
      ? sourceChecklist.items().find((item) => item.id === id)
      : undefined;
    const actor = `D. Ong • ${stamp}`;

    return new WorkflowOutcome({
      state: {
        ...state,
        orgChecklists: state.orgChecklists.map(
          (checklist) =>
            new OrgChecklist({
              ...checklist,
              sections: checklist.sections.map((section) => ({
                ...section,
                items: section.items.map((item) =>
                  item.id === id
                    ? new OrgChecklistItem({
                        ...item,
                        state: "CONFIRMED",
                        response,
                        confirmedBy: actor,
                        rejectedBy: undefined,
                        reason: undefined,
                      })
                    : item,
                ),
              })),
              customRiskItems: checklist.customRiskItems.map((item) =>
                item.id === id
                  ? new OrgChecklistItem({
                      ...item,
                      state: "CONFIRMED",
                      response,
                      confirmedBy: actor,
                      rejectedBy: undefined,
                      reason: undefined,
                    })
                  : item,
              ),
            }),
        ),
        eventAuditLogs:
          sourceChecklist && sourceItem
            ? {
                ...state.eventAuditLogs,
                [sourceChecklist.eventId]: [
                  ...(state.eventAuditLogs[sourceChecklist.eventId] ?? []),
                  new AuditEntry({
                    id: `audit-${Date.now()}`,
                    at: stamp,
                    actor: "Daniel Ong",
                    action:
                      sourceItem.state === "REJECTED"
                        ? "Rejected checklist item revised and confirmed"
                        : "Checklist item confirmed",
                    detail: sourceItem.text,
                    kind: "CONFIRM",
                  }),
                ],
              }
            : state.eventAuditLogs,
      },
      message: "Checklist item confirmed",
      variant: "success",
    });
  }

  static verifyItem({
    state,
    eventId,
    itemId,
  }: {
    state: SeedState;
    eventId: string;
    itemId: string;
  }): WorkflowOutcome {
    const stamp = DemoClock.nowStamp();
    const event = state.orgEvents.find((row) => row.id === eventId);
    const checklist = state.orgChecklists.find(
      (row) => row.eventId === eventId,
    );
    if (!event || !checklist) {
      return new WorkflowOutcome({
        state,
        message: OrgChecklist.verificationMessage(state, itemId),
        variant: "success",
      });
    }

    const source = new OrgChecklist(checklist)
      .items()
      .find((item) => item.id === itemId);
    if (!source) {
      return new WorkflowOutcome({
        state,
        message: OrgChecklist.verificationMessage(state, itemId),
        variant: "success",
      });
    }

    const updated = new OrgChecklist(checklist).updateItem(itemId, {
      state: "VERIFIED",
      verifiedBy: `A. Rahman • ${stamp}`,
      rejectedBy: undefined,
      reason: undefined,
    });
    const cleared = updated.isCleared();
    const awaiting = updated.isAwaitingCompliance();
    const nextEvent = cleared
      ? new OrgEvent(event).clearForRelease()
      : awaiting
        ? new OrgEvent(event).transitionTo("AWAITING_COMPLIANCE")
        : event;
    const entries: AuditEntry[] = [
      new AuditEntry({
        id: `audit-${Date.now()}-verified`,
        at: stamp,
        actor: "A. Rahman",
        action: "Checklist item verified",
        detail: source.text,
        kind: "VERIFY",
      }),
    ];
    if (cleared) {
      entries.push(
        new AuditEntry({
          id: `audit-${Date.now()}-approved`,
          at: stamp,
          actor: "A. Rahman",
          action: "Checklist approved",
          detail: "All checklist items verified by compliance.",
          kind: "APPROVE",
        }),
        new AuditEntry({
          id: `audit-${Date.now()}-certificate`,
          at: stamp,
          actor: "EventSafe",
          action: "Release certificate issued",
          detail: nextEvent.certificateId,
          kind: "CERTIFICATE",
        }),
      );
    }

    return new WorkflowOutcome({
      state: {
        ...state,
        orgChecklists: state.orgChecklists.map((row) =>
          row.eventId === eventId ? updated : row,
        ),
        orgEvents: state.orgEvents.map((row) =>
          row.id === eventId ? nextEvent : row,
        ),
        eventAuditLogs: {
          ...state.eventAuditLogs,
          [eventId]: [...(state.eventAuditLogs[eventId] ?? []), ...entries],
        },
        notifications: SeedState.withNotification(
          state,
          "EVENT_ORGANIZER",
          cleared
            ? `${event.name} is cleared for release`
            : `Compliance verified “${source.text}”`,
        ),
      },
      message: OrgChecklist.verificationMessage(state, itemId),
      variant: "success",
    });
  }

  static verifyItems({
    state,
    eventId,
  }: {
    state: SeedState;
    eventId: string;
  }): WorkflowOutcome {
    const stamp = DemoClock.nowStamp();
    const event = state.orgEvents.find((row) => row.id === eventId);
    const checklist = state.orgChecklists.find(
      (row) => row.eventId === eventId,
    );
    if (!event || !checklist) {
      return new WorkflowOutcome({
        state,
        message: "No checklist items are awaiting verification",
        variant: "info",
      });
    }

    const pending = new OrgChecklist(checklist)
      .items()
      .filter((item) => item.state === "CONFIRMED");
    if (pending.length === 0) {
      return new WorkflowOutcome({
        state,
        message: "No checklist items are awaiting verification",
        variant: "info",
      });
    }

    let updated = new OrgChecklist(checklist);
    for (const item of pending) {
      updated = updated.updateItem(item.id, {
        state: "VERIFIED",
        verifiedBy: `A. Rahman • ${stamp}`,
        rejectedBy: undefined,
        reason: undefined,
      });
    }

    const cleared = updated.isCleared();
    const awaiting = updated.isAwaitingCompliance();
    const nextEvent = cleared
      ? new OrgEvent(event).clearForRelease()
      : awaiting
        ? new OrgEvent(event).transitionTo("AWAITING_COMPLIANCE")
        : event;
    const entries: AuditEntry[] = pending.map(
      (item, index) =>
        new AuditEntry({
          id: `audit-${Date.now()}-verified-${index}`,
          at: stamp,
          actor: "A. Rahman",
          action: "Checklist item verified",
          detail: item.text,
          kind: "VERIFY",
        }),
    );
    if (cleared) {
      entries.push(
        new AuditEntry({
          id: `audit-${Date.now()}-approved`,
          at: stamp,
          actor: "A. Rahman",
          action: "Checklist approved",
          detail: "All checklist items verified by compliance.",
          kind: "APPROVE",
        }),
        new AuditEntry({
          id: `audit-${Date.now()}-certificate`,
          at: stamp,
          actor: "EventSafe",
          action: "Release certificate issued",
          detail: nextEvent.certificateId,
          kind: "CERTIFICATE",
        }),
      );
    }

    return new WorkflowOutcome({
      state: {
        ...state,
        orgChecklists: state.orgChecklists.map((row) =>
          row.eventId === eventId ? updated : row,
        ),
        orgEvents: state.orgEvents.map((row) =>
          row.id === eventId ? nextEvent : row,
        ),
        eventAuditLogs: {
          ...state.eventAuditLogs,
          [eventId]: [...(state.eventAuditLogs[eventId] ?? []), ...entries],
        },
        notifications: SeedState.withNotification(
          state,
          "EVENT_ORGANIZER",
          cleared
            ? `${event.name} is cleared for release`
            : `Compliance verified ${pending.length} checklist item${pending.length === 1 ? "" : "s"}`,
        ),
      },
      message: cleared
        ? `${event.name} is cleared for release`
        : `${pending.length} checklist item${pending.length === 1 ? "" : "s"} verified`,
      variant: "success",
    });
  }

  static rejectItem({
    state,
    eventId,
    itemId,
    reason,
  }: {
    state: SeedState;
    eventId: string;
    itemId: string;
    reason: string;
  }): WorkflowOutcome {
    const stamp = DemoClock.nowStamp();
    const event = state.orgEvents.find((row) => row.id === eventId);
    const checklist = state.orgChecklists.find(
      (row) => row.eventId === eventId,
    );
    if (!event || !checklist) {
      return new WorkflowOutcome({
        state,
        message: "Checklist item rejected — organizer notified",
        variant: "warning",
      });
    }

    const source = new OrgChecklist(checklist)
      .items()
      .find((item) => item.id === itemId);
    if (!source) {
      return new WorkflowOutcome({
        state,
        message: "Checklist item rejected — organizer notified",
        variant: "warning",
      });
    }

    const updated = new OrgChecklist(checklist).updateItem(itemId, {
      state: "REJECTED",
      rejectedBy: `A. Rahman • ${stamp}`,
      reason,
      verifiedBy: undefined,
    });

    return new WorkflowOutcome({
      state: {
        ...state,
        orgChecklists: state.orgChecklists.map((row) =>
          row.eventId === eventId ? updated : row,
        ),
        orgEvents: state.orgEvents.map((row) =>
          row.id === eventId && row.status !== "CLEARED"
            ? new OrgEvent(row).transitionTo("CONFIRM_ITEMS")
            : row,
        ),
        eventAuditLogs: {
          ...state.eventAuditLogs,
          [eventId]: [
            ...(state.eventAuditLogs[eventId] ?? []),
            new AuditEntry({
              id: `audit-${Date.now()}-rejected`,
              at: stamp,
              actor: "A. Rahman",
              action: "Checklist item rejected",
              detail: `${source.text} — ${reason}`,
              kind: "REJECT",
            }),
          ],
        },
        notifications: SeedState.withNotification(
          state,
          "EVENT_ORGANIZER",
          `“${source.text}” was rejected — revise and resubmit`,
        ),
      },
      message: "Checklist item rejected — organizer notified",
      variant: "warning",
    });
  }

  private static verificationMessage(state: SeedState, itemId: string): string {
    const everyOtherVerified = state.orgChecklists.some(
      (checklist) =>
        new OrgChecklist(checklist)
          .items()
          .some((item) => item.id === itemId) &&
        new OrgChecklist(checklist)
          .items()
          .every((row) => row.id === itemId || row.state === "VERIFIED"),
    );
    return everyOtherVerified
      ? "Item verified — event cleared for release"
      : "Checklist item verified";
  }
}

export class Checklist {
  name!: string;
  type!: string;
  jur!: string;
  versions!: ChecklistVersion[];

  constructor(init: any) {
    Object.assign(this, init);
    this.versions = init.versions.map((row: any) =>
      row instanceof ChecklistVersion ? row : new ChecklistVersion(row),
    );
  }

  static fromVersions(versions: any[]): Checklist[] {
    const grouped = new Map<string, any[]>();
    for (const version of versions) {
      const rows = grouped.get(version.name) ?? [];
      rows.push(version);
      grouped.set(version.name, rows);
    }
    return [...grouped].map(
      ([name, rows]) =>
        new Checklist({
          name,
          type: rows[0].type,
          jur: rows[0].jur,
          versions: rows,
        }),
    );
  }

  get effectiveVersion(): ChecklistVersion | undefined {
    return this.versions.find((version) => version.status === "EFFECTIVE");
  }

  get ver(): string {
    return this.effectiveVersion?.ver ?? this.versions[0]?.ver ?? "";
  }

  get status(): string {
    return this.effectiveVersion?.status ?? this.versions[0]?.status ?? "";
  }

  get decision(): string {
    return (
      this.versions.find((version) => version.ver === this.ver)?.decision ?? ""
    );
  }

  get versionCount(): number {
    return this.versions.length;
  }

  version(ver: string): ChecklistVersion | undefined {
    return this.versions.find((row) => row.ver === ver);
  }

  withVersion(version: ChecklistVersion): Checklist {
    const exists = this.versions.some((row) => row.ver === version.ver);
    return new Checklist({
      ...this,
      versions: exists
        ? this.versions.map((row) => (row.ver === version.ver ? version : row))
        : [...this.versions, version],
    });
  }
}
