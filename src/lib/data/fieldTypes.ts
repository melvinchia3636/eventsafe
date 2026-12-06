import { ChecklistFieldType } from "../models/fieldType";

export const FIELD_TYPES: ChecklistFieldType[] = [
  new ChecklistFieldType({ label: "Yes / No", type: "YES/NO", icon: "tabler:toggle-left" }),
  new ChecklistFieldType({ label: "Text", type: "TEXT", icon: "tabler:typography" }),
  new ChecklistFieldType({ label: "Number", type: "NUMBER", icon: "tabler:hash" }),
  new ChecklistFieldType({ label: "Dropdown", type: "DROPDOWN", icon: "tabler:chevron-down" }),
  new ChecklistFieldType({ label: "File upload", type: "FILE", icon: "tabler:upload" }),
  new ChecklistFieldType({ label: "Map pin (custom)", type: "MAP PIN", icon: "tabler:map-pin" }),
];
