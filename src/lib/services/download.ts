export class CsvExporter {
  static csvCell(value: unknown): string {
    const text = String(value ?? "");
    return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
  }
  static toCsv(rows: (string | number | undefined | null)[][]): string {
    return rows.map((row) => row.map((cell) => CsvExporter.csvCell(cell)).join(",")).join("\n");
  }
  static downloadFile(filename: string, content: string, type = "text/csv"): void {
    const blob = new Blob([content], { type: `${type};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    URL.revokeObjectURL(url);
  }
}
