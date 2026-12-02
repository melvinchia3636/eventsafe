
import { WorkflowOutcome } from "./outcome";
import { DemoClock } from "./time";
import type { SeedState } from "./state";

export class AuditEntry {
  id!: string;
  at!: string;
  actor!: string;
  action!: string;
  detail?: string;
  kind!: string;

  constructor(init: any) {
    Object.assign(this, init);
  }
}

export class AuditAlert {
  id!: string;
  title!: string;
  detail!: string;
  entity!: string;
  group!: string;
  at!: string;
  resolvedAt?: string;

  constructor(init: any) {
    Object.assign(this, init);
  }

  resolve(): AuditAlert {
    return new AuditAlert({ ...this, resolvedAt: DemoClock.nowStamp() });
  }

  static resolveAlert({
    state,
    alertId: id,
  }: {
    state: SeedState;
    alertId: string;
  }): WorkflowOutcome {
    return new WorkflowOutcome({
      state: {
        ...state,
        auditAlerts: state.auditAlerts.map((alert) =>
          alert.id === id ? new AuditAlert(alert).resolve() : alert,
        ),
      },
      message: "Audit alert reviewed and closed",
      variant: "success",
    });
  }
}

export class ChainedAuditEntry {
  entry!: AuditEntry;
  hash!: string;
  previous!: string;
  sequence!: number;

  constructor(init: any) {
    Object.assign(this, init);
  }
}

export class AuditChain {
  private previous = "00000000";
  private sequence = 0;

  get head(): string {
    return this.previous;
  }

  get length(): number {
    return this.sequence;
  }

  private static shortHash(input: string): string {
    let hash = 2166136261;
    for (let i = 0; i < input.length; i += 1) {
      hash ^= input.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(16).padStart(8, "0");
  }

  private static entryHash(previous: string, entry: AuditEntry): string {
    return AuditChain.shortHash(
      `${previous}|${entry.id}|${entry.at}|${entry.actor}|${entry.action}`,
    );
  }

  static headFor(entries: AuditEntry[]): string {
    let previous = "00000000";
    for (const entry of entries) {
      previous = AuditChain.entryHash(previous, entry);
    }
    return previous;
  }

  append(entry: AuditEntry): ChainedAuditEntry {
    const previous = this.previous;
    const hash = AuditChain.entryHash(previous, entry);
    this.previous = hash;
    this.sequence += 1;
    return new ChainedAuditEntry({
      entry,
      hash,
      previous,
      sequence: this.sequence,
    });
  }

  verifyIntegrity(entries: AuditEntry[]): boolean {
    return AuditChain.headFor(entries) === this.previous;
  }
}
