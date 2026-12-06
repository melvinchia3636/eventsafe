import type { SeedState } from "./state";

export type ToastVariant = "info" | "success" | "warning" | "error";

export type WorkflowToast = {
  message: string;
  variant: ToastVariant;
} | null;

export class WorkflowOutcome {
  state!: SeedState;
  message?: string;
  variant?: ToastVariant;

  constructor(init: {
    state: SeedState;
    message?: string;
    variant?: ToastVariant;
  }) {
    this.state = init.state;
    this.message = init.message;
    this.variant = init.variant;
  }
}

export class SubmitBuilderOutcome extends WorkflowOutcome {
  ok!: boolean;
  missing!: number;

  constructor(init: {
    state: SeedState;
    message?: string;
    variant?: ToastVariant;
    ok: boolean;
    missing: number;
  }) {
    super(init);
    this.ok = init.ok;
    this.missing = init.missing;
  }
}
