import type { AuditEntry } from "./data";

/** Small deterministic hash for the prototype's hash-chain display. */
export function shortHash(input: string) {
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

export function entryHash(previous: string, entry: AuditEntry) {
  return shortHash(
    `${previous}|${entry.id}|${entry.at}|${entry.actor}|${entry.action}`,
  );
}

export function auditChainHead(entries: AuditEntry[]) {
  let previous = "00000000";
  for (const entry of entries) {
    previous = entryHash(previous, entry);
  }
  return previous;
}
