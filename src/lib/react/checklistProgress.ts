import type { OrgChecklist, OrgChecklistSection } from "../models/checklist";

export class ChecklistProgress {
  total!: number;
  confirmed!: number;
  verified!: number;
  notConfirmed!: number;
  rejected!: number;
  awaitingCompliance!: number;
  percent!: number;

  constructor(checklist: OrgChecklist) {
    const items = checklist.items();
    const confirmed = items.filter(
      (item) => item.state === "CONFIRMED" || item.state === "VERIFIED",
    ).length;
    const verified = items.filter((item) => item.state === "VERIFIED").length;
    const notConfirmed = items.filter(
      (item) => item.state === "NOT_CONFIRMED",
    ).length;
    const rejected = items.filter((item) => item.state === "REJECTED").length;
    Object.assign(this, {
      total: items.length,
      confirmed,
      verified,
      notConfirmed,
      rejected,
      awaitingCompliance: items.length - verified,
      percent: items.length ? Math.round((confirmed / items.length) * 100) : 0,
    });
  }
}

export class SectionProgress {
  confirmed!: number;
  rejected!: number;
  total!: number;

  constructor(section: OrgChecklistSection) {
    const confirmed = section.items.filter(
      (item) => item.state === "CONFIRMED" || item.state === "VERIFIED",
    ).length;
    const rejected = section.items.filter(
      (item) => item.state === "REJECTED",
    ).length;
    Object.assign(this, { confirmed, rejected, total: section.items.length });
  }
}
