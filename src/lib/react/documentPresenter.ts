import type { DocRow } from "../models/common";

export class DocumentPresenter {
  static formatSize(sizeBytes: number): string {
    return `${(sizeBytes / 1024 / 1024).toFixed(1)} MB`;
  }

  static meta(document: DocRow): string {
    const required = document.required ? " • required" : "";
    return `${document.documentType}${required} • ${DocumentPresenter.formatSize(document.sizeBytes)}`;
  }
}
