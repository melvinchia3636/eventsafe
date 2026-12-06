import { useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Company, USERS } from "../../lib/data";
import { useStore } from "../../lib/react/store";
import { Button, Icon, SelectField, TextareaField, TextInput } from "../ui";

const EVENT_TYPES = ["Street marathon", "Festival", "Night market", "Parade", "Fun run", "Other"];

const requiredLabel = (label: string) => (
  <>
    {label} <span className="text-danger" aria-hidden="true">*</span>
  </>
);

const JURISDICTIONS = [
  "Harbour City Council (MY)",
  "Northgate Council (AU)",
  "Riverside Shire (UK)",
];

const INITIAL_DOCS = [
  { fileName: "route-map-10km.pdf", sizeBytes: 1887436 },
  { fileName: "public-liability-insurance.pdf", sizeBytes: 629145 },
];

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatEventDate(value: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function EventApplicationForm({ onSubmitted }: { onSubmitted: () => void }) {
  const { notify, submitOrgApplication } = useStore();
  const [eventName, setEventName] = useState("");
  const [description, setDescription] = useState("");
  const [eventType, setEventType] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [venue, setVenue] = useState("");
  const [attendance, setAttendance] = useState("");
  const [jurisdiction, setJurisdiction] = useState("");
  const [notes, setNotes] = useState("");
  const [planFile, setPlanFile] = useState<{ fileName: string; sizeBytes: number } | null>(null);
  const [docs, setDocs] = useState(INITIAL_DOCS);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const docInput = useRef<HTMLInputElement>(null);

  const addPlan = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setPlanFile({ fileName: file.name, sizeBytes: file.size });
      setErrors((current) => ({ ...current, plan: "" }));
    }
  };

  const addDocs = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    if (!files.length) return;
    setDocs((current) => [
      ...current,
      ...files.map((file) => ({ fileName: file.name, sizeBytes: file.size })),
    ]);
    event.target.value = "";
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (!eventName.trim()) next.eventName = "Enter the event name";
    if (!description.trim()) next.description = "Add a brief description of the event";
    if (!eventType) next.eventType = "Choose an event type";
    if (!startsAt) next.startsAt = "Choose the event date and start time";
    if (!venue.trim()) next.venue = "Enter the venue or route";
    if (!attendance.trim() || Number.isNaN(Number(attendance)) || Number(attendance) <= 0) {
      next.attendance = "Enter the expected peak attendance";
    }
    if (!jurisdiction) next.jurisdiction = "Choose the council where the event is held";
    if (!planFile) next.plan = "Attach the event plan";
    return next;
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length) {
      notify("Application not submitted: fix the highlighted fields", "error");
      return;
    }
    submitOrgApplication({
      name: eventName.trim(),
      description: description.trim(),
      type: eventType,
      date: formatEventDate(startsAt),
      jur: jurisdiction,
      submittedBy: USERS.EVENT_ORGANIZER.name,
      company:
        USERS.EVENT_ORGANIZER.company ?? new Company({ name: "Pace Events Sdn Bhd" }),
      documents: [
        ...(planFile
          ? [
              {
                fileName: planFile.fileName,
                documentType: "Event plan",
                required: true,
                sizeBytes: planFile.sizeBytes,
              },
            ]
          : []),
        ...docs.map((doc) => ({
          fileName: doc.fileName,
          documentType: "Supporting document",
          required: false,
          sizeBytes: doc.sizeBytes,
        })),
      ],
    });
    onSubmitted();
  };

  return (
    <form onSubmit={submit} noValidate>
      <p className="text-[13px] leading-5 text-muted">
        Send your event plan and documents once per event. The content team assigns the
        right checklist and any custom risk items, usually within 24 hours.
      </p>

      <div className="mt-4 flex flex-col gap-4">
        <TextInput
          label={requiredLabel("Event name")}
          value={eventName}
          onChange={(event) => setEventName(event.target.value)}
          placeholder="e.g. Harbour City Night Run"
          error={errors.eventName}
        />

        <TextInput
          label={requiredLabel("Brief description")}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="One sentence about the event"
          maxLength={140}
          error={errors.description}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SelectField
            label={requiredLabel("Event type")}
            value={eventType}
            onChange={(event) => setEventType(event.target.value)}
            error={errors.eventType}
          >
            <option value="">Choose a type…</option>
            {EVENT_TYPES.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </SelectField>
          <TextInput
            label={requiredLabel("Event date and start time")}
            type="datetime-local"
            value={startsAt}
            onChange={(event) => setStartsAt(event.target.value)}
            error={errors.startsAt}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextInput
            label={requiredLabel("Venue or route")}
            value={venue}
            onChange={(event) => setVenue(event.target.value)}
            placeholder="Address or start / finish points"
            error={errors.venue}
          />
          <TextInput
            label={requiredLabel("Expected attendance")}
            inputMode="numeric"
            value={attendance}
            onChange={(event) => setAttendance(event.target.value.replace(/[^\d]/g, ""))}
            placeholder="Peak number of people at once"
            error={errors.attendance}
          />
        </div>

        <SelectField
          label={requiredLabel("Jurisdiction (council)")}
          value={jurisdiction}
          onChange={(event) => setJurisdiction(event.target.value)}
          hint="Sets which local rules and time zone apply."
          error={errors.jurisdiction}
        >
          <option value="">Choose the council where the event is held…</option>
          {JURISDICTIONS.map((jur) => (
            <option key={jur}>{jur}</option>
          ))}
        </SelectField>

        <TextareaField
          label="Anything unusual about the site?"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="e.g. Runners cross a live tram line; food stalls with gas burners; event ends after midnight."
          rows={3}
        />

        <div className="flex flex-col gap-1.5">
          <span className="text-[12px] font-medium">Event plan <span className="text-danger" aria-hidden="true">*</span></span>
          <label
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              const file = event.dataTransfer.files?.[0];
              if (file) {
                setPlanFile({ fileName: file.name, sizeBytes: file.size });
                setErrors((current) => ({ ...current, plan: "" }));
              }
            }}
            className={`flex cursor-pointer flex-col items-center justify-center gap-1 border border-dashed bg-wash px-4 py-6 text-center ${
              errors.plan ? "border-danger" : "border-ink/60"
            }`}
          >
            <Icon icon="tabler:upload" className="h-5 w-5" />
            <span className="text-[13px] font-medium">Drag a file here or choose a file</span>
            <span className="text-[11px] text-muted">PDF, JPG or PNG • up to 20 MB</span>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              className="hidden"
              onChange={addPlan}
            />
          </label>
          {planFile && (
            <div className="flex items-center justify-between gap-3 border border-ink/20 px-3 py-2 text-[12px]">
              <span className="flex min-w-0 items-center gap-1.5">
                <Icon icon="tabler:check" className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{planFile.fileName}</span>
              </span>
              <span className="shrink-0 text-muted">{formatSize(planFile.sizeBytes)}</span>
            </div>
          )}
          {errors.plan && (
            <span className="flex items-center gap-1 text-[11px] font-medium text-danger">
              <span aria-hidden="true">⚠</span> {errors.plan}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-[12px] font-medium">Supporting documents (optional)</span>
          <div className="border border-ink">
            {docs.map((doc) => (
              <div
                key={`${doc.fileName}-${doc.sizeBytes}`}
                className="flex items-center gap-3 border-b border-ink/10 px-3 py-2 text-[12px] last:border-b-0"
              >
                <Icon icon="tabler:check" className="h-3.5 w-3.5 shrink-0" />
                <span className="min-w-0 flex-1 truncate">
                  {doc.fileName} • {formatSize(doc.sizeBytes)}
                </span>
                <button
                  type="button"
                  className="cursor-pointer text-[11px] underline"
                  onClick={() =>
                    setDocs((current) => current.filter((item) => item !== doc))
                  }
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          <div className="mt-1">
            <Button
              type="button"
              variant="secondary"
              className="h-10 w-full"
              onClick={() => docInput.current?.click()}
            >
              <Icon icon="tabler:plus" className="h-4 w-4" /> Add another document
            </Button>
            <input ref={docInput} type="file" multiple className="hidden" onChange={addDocs} />
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-ink pt-4">
        <Button
          type="button"
          className="h-11"
          onClick={() => notify("Draft saved • application not submitted", "info")}
        >
          <Icon icon="tabler:device-floppy" className="h-4 w-4" /> Save as draft
        </Button>
        <Button type="submit" variant="primary" className="h-11">
          <Icon icon="tabler:send" className="h-4 w-4" /> Submit application
        </Button>
      </div>
    </form>
  );
}
