import type { OrgChecklistItem } from "../../lib/data";
import { Icon, SelectField, TextInput } from "../ui";

export function OrgItemField({
  item,
  value,
  onChange,
}: {
  item: OrgChecklistItem;
  value: string;
  onChange: (value: string) => void;
}) {
  if (item.type === "CHECKBOX") {
    return (
      <label className="flex cursor-pointer items-center gap-2 text-[12px]">
        <input
          type="checkbox"
          checked={value === "Yes"}
          onChange={(event) => onChange(event.target.checked ? "Yes" : "")}
          className="h-4 w-4 accent-ink"
        />
        This is in place
      </label>
    );
  }

  if (item.type === "YES/NO") {
    return (
      <SelectField
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10"
      >
        <option value="">Choose…</option>
        <option value="Yes">Yes</option>
        <option value="No">No</option>
      </SelectField>
    );
  }

  if (item.type === "DROPDOWN") {
    return (
      <SelectField
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10"
      >
        <option value="">Choose…</option>
        {(item.options ?? []).map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </SelectField>
    );
  }

  if (item.type === "FILE") {
    return (
      <label className="flex cursor-pointer items-center gap-2 border border-dashed border-ink/60 px-3 py-2 text-[12px] hover:bg-wash">
        <Icon icon="lucide:upload" className="h-4 w-4" />
        <span className="min-w-0 flex-1 truncate">
          {value || "Choose a file to attach"}
        </span>
        <input
          type="file"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) onChange(file.name);
          }}
        />
      </label>
    );
  }

  return (
    <TextInput
      value={value}
      onChange={(event) => onChange(event.target.value)}
      inputMode={item.type === "NUMBER" ? "numeric" : undefined}
      placeholder={
        item.type === "NUMBER"
          ? "Enter a number"
          : item.type === "MAP PIN"
            ? "Coordinates or address"
            : "Enter details…"
      }
      className="h-10"
    />
  );
}
