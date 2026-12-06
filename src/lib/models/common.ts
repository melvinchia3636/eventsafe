
export const APPROVER = "A. Rahman";

export class ChecklistSection {
  id!: string;
  name!: string;

  constructor(init: any) {
    Object.assign(this, init);
  }
}

export class ChecklistItem {
  id!: string;
  type!: string;
  text!: string;
  help?: string;
  weight?: number | null;
  req?: boolean;
  code?: string;
  reason?: string;
  options?: string[];

  constructor(init: any) {
    Object.assign(this, init);
  }
}

export class DocRow {
  fileName!: string;
  documentType!: string;
  required!: boolean;
  sizeBytes!: number;

  constructor(init: any) {
    Object.assign(this, init);
    this.fileName = init.fileName ?? init.name;
    this.required = init.required ?? false;
    this.sizeBytes = init.sizeBytes ?? 0;
    this.documentType =
      init.documentType ??
      (init.meta ? String(init.meta).split(" • ")[0] : "Supporting document");
  }
}

