import dayjs, { type Dayjs } from "dayjs";

export class DemoClock {
  private static readonly NOW = dayjs("2026-11-06T10:40:00+08:00");

  private static parse(stamp: string): Dayjs | null {
    const cleaned = stamp
      .replace(" MYT", "")
      .replace(/^(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun) /, "")
      .replace(",", " ")
      .trim();
    const dated = /\d{4}/.test(cleaned)
      ? cleaned
      : cleaned.replace(/(\d{1,2} \w{3})( \d{2}:\d{2})/, "$1 2026$2");
    const parsed = dayjs(dated);
    return parsed.isValid() ? parsed : null;
  }

  static nowStamp(): string {
    return `${DemoClock.NOW.format("D MMM YYYY, HH:mm")} MYT`;
  }

  static hoursBetween(from: string, to: string): number {
    const start = DemoClock.parse(from);
    const end = DemoClock.parse(to);
    if (!start || !end) return 0;
    return Math.max(0, Math.floor(end.diff(start, "hour", true)));
  }

  static hoursSince(stamp: string): number {
    const parsed = DemoClock.parse(stamp);
    if (!parsed) return 0;
    return Math.max(0, Math.floor(DemoClock.NOW.diff(parsed, "hour", true)));
  }
}
