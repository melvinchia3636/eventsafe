export class ChecklistFieldType {
  label!: string;
  type!: string;
  icon!: string;

  constructor(init: { label: string; type: string; icon: string }) {
    Object.assign(this, init);
  }
}

export class ChecklistFieldTypeRegistry {
  static all(types: ChecklistFieldType[]): ChecklistFieldType[] {
    return types;
  }

  static get(types: ChecklistFieldType[], type: string): ChecklistFieldType | undefined {
    return types.find((field) => field.type === type);
  }
}
