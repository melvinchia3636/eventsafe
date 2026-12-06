import type { OrgChecklistItem } from "../../lib/data";
import { cn, Icon, SelectField, TextInput, ToggleSwitch } from "../ui";

export function OrgItemField({
  item,
  value,
  onChange,
}: {
  item: OrgChecklistItem;
  value: string;
  onChange: (value: string) => void;
}) {
  if (item.type === "YES/NO") {
    return (
      <div className="flex h-10 items-center gap-3">
        <button
          type="button"
          onClick={() => onChange("No")}
          className={cn(
            "cursor-pointer text-[12px] transition-colors",
            value === "No" ? "font-medium text-ink" : "text-muted hover:text-ink",
          )}
        >
          No
        </button>
        <ToggleSwitch
          checked={value === "Yes"}
          onChange={(checked) => onChange(checked ? "Yes" : "No")}
          label={item.text}
        />
        <button
          type="button"
          onClick={() => onChange("Yes")}
          className={cn(
            "cursor-pointer text-[12px] transition-colors",
            value === "Yes" ? "font-medium text-ink" : "text-muted hover:text-ink",
          )}
        >
          Yes
        </button>
        {!value && (
          <span className="text-[11px] text-muted">Select an answer</span>
        )}
      </div>
    );
  }

  if (item.type === "DROPDOWN") {
    return (
      <SelectField
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={item.text}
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
        <Icon icon="tabler:upload" className="h-4 w-4" />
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
