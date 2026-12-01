export const FIELD_TYPES: { label: string; type: string; icon: string }[] = [
  { label: "Yes / No", type: "YES/NO", icon: "lucide:toggle-left" },
  { label: "Text", type: "TEXT", icon: "lucide:type" },
  { label: "Number", type: "NUMBER", icon: "lucide:hash" },
  { label: "Dropdown", type: "DROPDOWN", icon: "lucide:chevron-down" },
  { label: "File upload", type: "FILE", icon: "lucide:upload" },
  { label: "Map pin (custom)", type: "MAP PIN", icon: "lucide:map-pin" },
];

export function checklistItemTypeMeta(type: string) {
  return FIELD_TYPES.find((field) => field.type === type);
}
