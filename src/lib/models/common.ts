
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

  constructor(init: any) {
    Object.assign(this, init);
  }
}

export class DocRow {
  name!: string;
  meta!: string;

  constructor(init: any) {
    Object.assign(this, init);
  }
}

export class Suggestion {
  id!: string;
  name!: string;
  meta!: string;
  why!: string;

  constructor(init: any) {
    Object.assign(this, init);
  }
}
