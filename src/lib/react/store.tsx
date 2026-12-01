import { create } from "zustand";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import type { Role } from "../enums";
import {
  ApplicationInput,
  AuditAlert,
  Builder,
  BuilderSection,
  ChecklistAssignment,
  Checklist,
  ChecklistReview,
  EventApplication,
  OrgChecklist,
  SeedStateFactory,
  User,
  ChecklistVersion,
} from "../models";
import type {
  DraftItem,
  SeedState,
  SubmitBuilderOutcome,
  ToastVariant,
  WorkflowOutcome,
  WorkflowToast,
} from "../models";
import { USERS } from "../data";
import { StatePersistenceService } from "../services/persistence";

dayjs.extend(utc);

export type { ToastVariant } from "../models/outcome";

export interface WorkflowState extends SeedState {
  user: User | null;
  toast: WorkflowToast;
  notify: (message: string, variant?: ToastVariant) => void;
  login: (email: string) => Role;
  logout: () => void;
  updateBuilder: (patch: Partial<Builder>) => void;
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
  assignChecklist: (id: string) => void;
  setChoice: (appId: string, choice: string) => void;
  confirmOrgItem: (id: string, response: string) => void;
  approveReview: (id: string) => void;
  rejectReview: (id: string, reason: string) => void;
  approveAssignment: (id: string) => void;
  rejectAssignment: (id: string, reason: string) => void;
  verifyOrgItem: (eventId: string, itemId: string) => void;
  rejectOrgItem: (eventId: string, itemId: string, reason: string) => void;
  resolveAuditAlert: (id: string) => void;
  submitOrgApplication: (input: ApplicationInput) => void;
  clearNotifications: () => void;
  allItems: () => DraftItem[];
  missingWeights: () => DraftItem[];
  checklistRows: () => Checklist[];
  versions: ChecklistVersion[];
  versionsFor: (name: string) => ChecklistVersion[];
}

let toastTimer: number | null = null;

const initial = SeedStateFactory.hydrate(StatePersistenceService.load());

export const useWorkflowStore = create<WorkflowState>((set, get) => {
  const commit = (next: SeedState): void => {
    StatePersistenceService.save(next);
    set({
      ...next,
      versions: next.checklists.flatMap((checklist) => checklist.versions),
      user: User.fromRole(USERS, next.role),
    });
  };

  const notify = (message: string, variant: ToastVariant = "info"): void => {
    set({ toast: { message, variant } });
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => set({ toast: null }), 3200);
  };

  const apply = (
    action: (state: SeedState) => WorkflowOutcome | null,
  ): WorkflowOutcome | null => {
    const current = get();
    const outcome = action(current);
    if (!outcome) return null;
    if (outcome.state !== current) commit(outcome.state);
    if (outcome.message) notify(outcome.message, outcome.variant);
    return outcome;
  };

  const stamp = (): string =>
    `${dayjs().utcOffset(8).format("D MMM YYYY, HH:mm")} MYT`;

  return {
    ...initial,
    versions: initial.checklists.flatMap((checklist) => checklist.versions),
    user: User.fromRole(USERS, initial.role),
    toast: null,

    notify,

    login: (email) => {
      const result = User.login(get(), email, USERS);
      commit(result.state);
      return result.role;
    },

    logout: () => commit(User.logout(get())),

    updateBuilder: (patch) => commit(Builder.update(get(), patch)),

    updateItem: (id, patch) => commit(BuilderSection.updateItem(get(), id, patch)),

    addField: (type, sectionId, index) =>
      commit(BuilderSection.addField(get(), type, sectionId, index)),

    moveItem: (id, toSectionId, index) =>
      commit(BuilderSection.moveItem(get(), id, toSectionId, index)),

    addSection: (name) => commit(Builder.addSection(get(), name)),

    renameSection: (id, name) => commit(BuilderSection.renameSection(get(), id, name)),

    moveSection: (id, toIndex) => commit(Builder.moveSection(get(), id, toIndex)),

    removeSection: (id) => commit(Builder.removeSection(get(), id)),

    removeItem: (id) => commit(BuilderSection.removeItem(get(), id)),

    saveDraft: () => {
      apply((state) => Builder.saveDraft(state));
    },

    submitBuilder: () => {
      const outcome = apply((state) =>
        Builder.submit(state, USERS.CONTENT_SPECIALIST.name, stamp()),
      ) as SubmitBuilderOutcome | null;
      return {
        ok: outcome ? outcome.ok : false,
        missing: outcome ? outcome.missing : 0,
      };
    },

    assignChecklist: (id) => {
      apply((state) =>
        EventApplication.assignChecklist(
          state,
          id,
          USERS.CONTENT_SPECIALIST.name,
          stamp(),
        ),
      );
    },

    setChoice: (appId, choice) =>
      commit(EventApplication.setChoice(get(), appId, choice)),

    confirmOrgItem: (id, response) => {
      apply((state) => OrgChecklist.confirmItem(state, id, response, stamp()));
    },

    approveReview: (id) => {
      apply((state) => ChecklistReview.approve(state, id, stamp()));
    },

    rejectReview: (id, reason) => {
      apply((state) => ChecklistReview.reject(state, id, stamp(), reason));
    },

    approveAssignment: (id) => {
      apply((state) => ChecklistAssignment.approve(state, id, stamp()));
    },

    rejectAssignment: (id, reason) => {
      apply((state) =>
        ChecklistAssignment.reject(state, id, stamp(), reason),
      );
    },

    verifyOrgItem: (eventId, itemId) => {
      apply((state) => OrgChecklist.verifyItem(state, eventId, itemId, stamp()));
    },

    rejectOrgItem: (eventId, itemId, reason) => {
      apply((state) =>
        OrgChecklist.rejectItem(state, eventId, itemId, stamp(), reason),
      );
    },

    resolveAuditAlert: (id) => {
      apply((state) => AuditAlert.resolveAlert(state, id, stamp()));
    },

    submitOrgApplication: (input) => {
      apply((state) => EventApplication.submit(state, input, stamp()));
    },

    clearNotifications: () => commit(User.clearNotifications(get())),

    allItems: () => new Builder(get().builder).items(),

    missingWeights: () => new Builder(get().builder).missingWeights(),

    checklistRows: () => get().checklists,

    versionsFor: (name) =>
      get().checklists.find((checklist) => checklist.name === name)?.versions ?? [],
  };
});

export function useStore(): WorkflowState {
  return useWorkflowStore();
}
