import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ChecklistItemType } from "../../components/checklist/ChecklistItemType";
import {
  BackLink,
  Button,
  Chip,
  EmptyState,
  EventIdBadge,
  Icon,
  Modal,
  TextareaField,
} from "../../components/ui";
import { organizerCompany } from "../../lib/compliance";
import { useStore } from "../../lib/store";

export function VerifyItemPage() {
  const { eventId, itemId } = useParams();
  const {
    orgEvents,
    orgChecklists,
    verifyOrgItem,
    rejectOrgItem,
    notify,
  } = useStore();
  const navigate = useNavigate();
  const [rejectOpen, setRejectOpen] = useState(false);
  const [reason, setReason] = useState("");

  const event = orgEvents.find((row) => row.id === eventId);
  const checklist = orgChecklists.find((row) => row.eventId === eventId);
  const items = checklist
    ? [
        ...checklist.sections.flatMap((section) => section.items),
        ...checklist.customRiskItems,
      ]
    : [];
  const item = items.find((row) => row.id === itemId);
  const custom = checklist?.customRiskItems.some((row) => row.id === itemId);

  if (!event || !checklist || !item) {
    return (
      <div>
        <BackLink to="/" className="mb-3">
          Back to review queues
        </BackLink>
        <EmptyState
          icon={<Icon icon="lucide:list-x" className="h-8 w-8" />}
          title="Item not found"
          body="This checklist item is no longer waiting for verification."
        />
      </div>
    );
  }

  const pending = item.state === "confirmed";
  const verified = item.state === "verified";
  const rejected = item.state === "rejected";

  return (
    <div>
      <BackLink to="/" className="mb-3">
        Back to review queues
      </BackLink>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <EventIdBadge id={event.reference} />
            <Chip tone="muted">
              {custom ? "Custom risk item" : "Checklist item"}
            </Chip>
          </div>
          <h1 className="mt-2 max-w-3xl text-[30px] font-semibold leading-tight">
            {item.text}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {event.name} · {event.date} · {event.jur}
          </p>
        </div>
        <Chip
          tone={verified ? "success" : rejected ? "danger" : "warning"}
        >
          <Icon
            icon={
              verified
                ? "lucide:check-check"
                : rejected
                  ? "lucide:circle-x"
                  : "lucide:clock"
            }
            className="h-3 w-3"
          />
          {verified
            ? "Verified"
            : rejected
              ? "Rejected"
              : "Awaiting verification"}
        </Chip>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex flex-col gap-5">
          <section className="border border-ink p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h2 className="text-[16px] font-semibold">Organizer response</h2>
              <div className="flex flex-wrap items-center gap-2">
                <ChecklistItemType type={item.type} />
                {item.weight ? (
                  <span className="text-[11px] text-muted">
                    weight {item.weight}/10
                  </span>
                ) : null}
              </div>
            </div>
            <div className="mt-3 border-2 border-ink px-4 py-3 text-[15px] font-medium">
              {item.response ?? "No response recorded"}
            </div>
            {item.help ? (
              <p className="mt-2 text-[11px] text-muted">{item.help}</p>
            ) : null}
            <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-muted">
              {item.confirmedBy ? (
                <span className="inline-flex items-center gap-1">
                  <Icon icon="lucide:check" className="h-3 w-3 text-success" />
                  Confirmed by {item.confirmedBy}
                </span>
              ) : null}
              {item.type === "FILE" || item.type === "MAP PIN" ? (
                <button
                  type="button"
                  onClick={() =>
                    notify("Evidence opened (preview placeholder)", "info")
                  }
                  className="cursor-pointer font-medium text-ink underline underline-offset-2"
                >
                  View evidence
                </button>
              ) : null}
            </div>
          </section>

          {custom ? (
            <section className="border border-ink p-5">
              <h2 className="flex items-center gap-2 text-[16px] font-semibold">
                <Icon icon="lucide:shield-alert" className="h-4 w-4" />
                Custom risk item
              </h2>
              <dl className="mt-3 grid grid-cols-[130px_1fr] gap-y-2 text-[12px]">
                <dt className="text-muted">Reference</dt>
                <dd className="font-mono">{item.code ?? item.id}</dd>
                <dt className="text-muted">Risk reason</dt>
                <dd>{item.reason ?? "—"}</dd>
                <dt className="text-muted">Risk weight</dt>
                <dd>{item.weight ?? "—"} / 10</dd>
              </dl>
            </section>
          ) : null}

          <section className="border border-ink p-5">
            <h2 className="text-[16px] font-semibold">Event context</h2>
            <dl className="mt-3 grid grid-cols-[130px_1fr] gap-y-2 text-[12px]">
              <dt className="text-muted">Event</dt>
              <dd>
                {event.name} <span className="text-muted">({event.reference})</span>
              </dd>
              <dt className="text-muted">Organizer</dt>
              <dd>
                {event.submittedBy} · {organizerCompany(event)}
              </dd>
              <dt className="text-muted">Event date</dt>
              <dd>{event.date}</dd>
              <dt className="text-muted">Jurisdiction</dt>
              <dd>{event.jur}</dd>
              <dt className="text-muted">Checklist</dt>
              <dd>
                {checklist.checklistName} · {checklist.version}
              </dd>
            </dl>
          </section>
        </div>

        <div className="flex flex-col gap-5">
          <section className="border-2 border-ink p-5 xl:sticky xl:top-6">
            <h2 className="text-[16px] font-semibold">Decision</h2>
            {pending ? (
              <>
                <p className="mt-3 text-[12px] leading-5 text-muted">
                  Verifying confirms that the response and evidence meet the checklist
                  requirement. When every item is verified, the event is cleared and a
                  release certificate is issued.
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  <Button
                    variant="primary"
                    className="h-11 w-full"
                    onClick={() => {
                      verifyOrgItem(event.id, item.id);
                      navigate("/");
                    }}
                  >
                    <Icon icon="lucide:check-check" className="h-4 w-4" />
                    Verify item
                  </Button>
                  <Button
                    variant="danger"
                    className="h-11 w-full"
                    onClick={() => setRejectOpen(true)}
                  >
                    <Icon icon="lucide:circle-x" className="h-4 w-4" />
                    Reject…
                  </Button>
                </div>
                <p className="mt-3 flex items-center gap-1.5 text-[10px] text-muted">
                  <Icon icon="lucide:scroll-text" className="h-3 w-3" />
                  The decision is written to the event audit log.
                </p>
              </>
            ) : (
              <>
                <div className="mt-3 border border-ink/20 bg-wash px-3 py-2 text-[12px]">
                  {verified ? (
                    <>
                      <b className="text-success">Verified.</b>{" "}
                      {item.verifiedBy ?? "Verified by compliance."}
                    </>
                  ) : (
                    <>
                      <b className="text-danger">Rejected.</b>{" "}
                      {item.reason ?? "A revised response is required."}
                      {item.rejectedBy ? (
                        <div className="mt-1 text-[11px] text-muted">
                          {item.rejectedBy}
                        </div>
                      ) : null}
                    </>
                  )}
                </div>
                <Button
                  className="mt-4 h-10 w-full"
                  onClick={() => navigate("/")}
                >
                  <Icon icon="lucide:arrow-left" className="h-4 w-4" />
                  Back to review queues
                </Button>
              </>
            )}
          </section>
        </div>
      </div>

      <Modal
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        title="Reject checklist item"
        subtitle={item.text}
        footer={
          <>
            <Button className="h-10" onClick={() => setRejectOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              className="h-10"
              disabled={!reason.trim()}
              onClick={() => {
                rejectOrgItem(event.id, item.id, reason.trim());
                setRejectOpen(false);
                navigate("/");
              }}
            >
              <Icon icon="lucide:circle-x" className="h-4 w-4" />
              Reject item
            </Button>
          </>
        }
      >
        <p className="text-[12px] leading-5 text-muted">
          The organizer will be asked to revise this item and resubmit it for
          verification.
        </p>
        <TextareaField
          label="Reason for rejection"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          placeholder="What must the organizer change or provide?"
          rows={4}
          fieldClassName="mt-3"
          autoFocus
        />
      </Modal>
    </div>
  );
}
