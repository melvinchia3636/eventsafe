import { useState } from "react";
import { FIELD_TYPES, type DraftItem } from "../lib/data";
import { Button, Icon, Modal, SelectField, TextInput, TextareaField } from "./ui";

export function ItemEditorModal({
  item,
  locked = false,
  mode = "draft",
  onClose,
  onSave,
  onRemove,
}: {
  item: DraftItem;
  locked?: boolean;
  mode?: "draft" | "custom";
  onClose: () => void;
  onSave: (item: DraftItem) => void;
  onRemove?: () => void;
}) {
  const [draft, setDraft] = useState<DraftItem>(item);
  const custom = mode === "custom";
  const patch = (next: Partial<DraftItem>) =>
    setDraft((current) => ({ ...current, ...next }));
  const canSave =
    !draft.text.trim() || (custom && !draft.reason?.trim()) ? false : true;

  return (
    <Modal
      open
      onClose={onClose}
      title={custom ? "Custom checklist item" : "Item properties"}
      subtitle={
        custom
          ? "Define a site-specific item for this application"
          : `${item.type} • ${item.text || "Untitled item"}`
      }
      footer={
        <div className="flex w-full items-center justify-between gap-2">
          {onRemove ? (
            <Button
              variant="danger"
              className="h-10"
              onClick={onRemove}
              disabled={locked}
            >
              <Icon icon="tabler:trash" className="h-4 w-4" /> Remove item
            </Button>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-2">
            <Button className="h-10" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="primary"
              className="h-10"
              disabled={locked || !canSave}
              onClick={() => {
                onSave(draft);
                onClose();
              }}
            >
              <Icon icon="tabler:device-floppy" className="h-4 w-4" />
              {custom ? "Add item" : "Save changes"}
            </Button>
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-3">
        {custom && (
          <SelectField
            label="Field type"
            required
            value={draft.type}
            onChange={(event) => patch({ type: event.target.value })}
          >
            {FIELD_TYPES.map((field) => (
              <option key={field.type} value={field.type}>
                {field.label}
              </option>
            ))}
          </SelectField>
        )}
        <TextInput
          label="Item text"
          required
          value={draft.text}
          disabled={locked}
          onChange={(event) => patch({ text: event.target.value })}
        />
        <TextareaField
          label="Help text (shown to organizer)"
          value={draft.help}
          disabled={locked}
          onChange={(event) => patch({ help: event.target.value })}
          className="min-h-[56px]"
        />
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={draft.req}
            disabled={locked}
            onChange={(event) => patch({ req: event.target.checked })}
            className="h-4 w-4 accent-ink"
          />
          Required item
        </label>
        <hr className="border-ink/20" />
        <TextInput
          label="Weight score (0–10)"
          required
          right={
            <span className="text-[10px] text-muted">
              0 • minor — 10 • critical
            </span>
          }
          type="number"
          min={0}
          max={10}
          value={draft.weight ?? ""}
          disabled={locked}
          onChange={(event) =>
            patch({
              weight:
                event.target.value === ""
                  ? null
                  : Math.max(0, Math.min(10, Number(event.target.value))),
            })
          }
          error={
            draft.req && draft.weight === null
              ? "Weight is required before submitting"
              : undefined
          }
        />

        {custom ? (
          <>
            <TextInput
              label="Reason"
              required
              value={draft.reason ?? ""}
              disabled={locked}
              onChange={(event) => patch({ reason: event.target.value })}
            />
            {draft.type === "DROPDOWN" && (
              <TextInput
                label="Options"
                required
                value={draft.options?.join(", ") ?? ""}
                disabled={locked}
                placeholder="Comma-separated options"
                onChange={(event) =>
                  patch({
                    options: event.target.value
                      .split(",")
                      .map((option) => option.trim())
                      .filter(Boolean),
                  })
                }
              />
            )}
          </>
        ) : (
          <>
            <div className="flex flex-col gap-1.5">
              <span className="text-[12px] font-medium">Scoring rule</span>
              <div className="flex gap-2">
                <SelectField
                  value={draft.rule}
                  disabled={locked}
                  onChange={(event) => patch({ rule: event.target.value })}
                  fieldClassName="w-28"
                >
                  {["No", "Yes"].map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </SelectField>
                <SelectField
                  value={draft.effect}
                  disabled={locked}
                  onChange={(event) => patch({ effect: event.target.value })}
                >
                  {[
                    "add full weight to risk score",
                    "add half weight to risk score",
                    "no effect on risk score",
                  ].map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </SelectField>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-[12px] font-medium">
                Show this item only if…
              </span>
              <SelectField
                value={draft.cond?.field ?? "(always show)"}
                disabled={locked}
                onChange={(event) => {
                  const field = event.target.value;
                  if (field === "(always show)") {
                    patch({ cond: null });
                    return;
                  }
                  const defaults: Record<string, { op: string; val: string }> = {
                    "Expected attendance": { op: "is more than", val: "5,000" },
                    "Event ends after": { op: "is more than", val: "22:00" },
                    "Event type": { op: "is", val: "Festival" },
                  };
                  patch({ cond: { field, ...defaults[field] } });
                }}
              >
                {[
                  "(always show)",
                  "Expected attendance",
                  "Event ends after",
                  "Event type",
                ].map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </SelectField>
              {draft.cond && (
                <div className="mt-1 flex gap-2">
                  <SelectField
                    value={draft.cond.op}
                    disabled={locked}
                    onChange={(event) =>
                      patch({
                        cond: { ...draft.cond!, op: event.target.value },
                      })
                    }
                    fieldClassName="w-24"
                  >
                    {(draft.cond.field === "Event type"
                      ? [
                          { value: "is", label: "=" },
                          { value: "is not", label: "≠" },
                        ]
                      : [
                          { value: "is more than", label: ">" },
                          { value: "is less than", label: "<" },
                          { value: "is", label: "=" },
                        ]
                    ).map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </SelectField>
                  {draft.cond.field === "Event type" ? (
                    <SelectField
                      value={draft.cond.val}
                      disabled={locked}
                      onChange={(event) =>
                        patch({
                          cond: { ...draft.cond!, val: event.target.value },
                        })
                      }
                    >
                      {[
                        "Street marathon",
                        "Festival",
                        "Night market",
                        "Parade",
                        "Fun run",
                      ].map((option) => (
                        <option key={option}>{option}</option>
                      ))}
                    </SelectField>
                  ) : (
                    <TextInput
                      value={draft.cond.val}
                      disabled={locked}
                      type={
                        draft.cond.field === "Event ends after" ? "time" : "text"
                      }
                      inputMode={
                        draft.cond.field === "Expected attendance"
                          ? "numeric"
                          : undefined
                      }
                      placeholder={
                        draft.cond.field === "Expected attendance"
                          ? "e.g. 5,000"
                          : "HH:MM"
                      }
                      onChange={(event) =>
                        patch({
                          cond: { ...draft.cond!, val: event.target.value },
                        })
                      }
                    />
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
