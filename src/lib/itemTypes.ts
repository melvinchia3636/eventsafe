export const FIELD_TYPES: { label: string; type: string; icon: string }[] = [
  { label: "Yes / No", type: "YES/NO", icon: "tabler:toggle-left" },
  { label: "Text", type: "TEXT", icon: "tabler:typography" },
  { label: "Number", type: "NUMBER", icon: "tabler:hash" },
  { label: "Dropdown", type: "DROPDOWN", icon: "tabler:chevron-down" },
  { label: "File upload", type: "FILE", icon: "tabler:upload" },
  { label: "Map pin (custom)", type: "MAP PIN", icon: "tabler:map-pin" },
];

export function fieldTypeMeta(type: string) {
  return FIELD_TYPES.find((field) => field.type === type);
}
