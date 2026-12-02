import dayjs from "dayjs";
import type { OrgChecklistItem } from "../models/checklist";

export class ChecklistItemPresenter {
  static confirmedActor(item: OrgChecklistItem): string {
    if (!item.confirmedBy) return "Organizer";
    return ChecklistItemPresenter.shortPerson(
      item.confirmedBy.split(" • ")[0],
    );
  }

  static confirmedTime(item: OrgChecklistItem): number {
    const stamp = item.confirmedBy?.split(" • ")[1];
    if (!stamp) return 0;
    const cleaned = /\d{4}/.test(stamp) ? stamp : `${stamp} 2026`;
    const parsed = dayjs(cleaned.replace(" MYT", ""));
    return parsed.isValid() ? parsed.valueOf() : 0;
  }

  private static shortPerson(name: string): string {
    const parts = name.trim().split(/\s+/);
    if (parts.length < 2 || parts[0].length <= 2) return name;
    return `${parts[0][0]}. ${parts.slice(1).join(" ")}`;
  }
}
