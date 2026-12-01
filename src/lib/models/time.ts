import dayjs from "dayjs";

export class DemoClock {
  private static readonly NOW = dayjs("2026-11-06T10:40:00+08:00");

  static hoursSince(stamp: string): number {
    const cleaned = stamp
      .replace(" MYT", "")
      .replace(/^(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun) /, "")
      .replace(",", " ")
      .trim();
    const dated = /\d{4}/.test(cleaned)
      ? cleaned
      : cleaned.replace(/(\d{1,2} \w{3})( \d{2}:\d{2})/, "$1 2026$2");
    const parsed = dayjs(dated);
    if (!parsed.isValid()) return 0;
    return Math.max(0, Math.floor(DemoClock.NOW.diff(parsed, "hour", true)));
  }
}
