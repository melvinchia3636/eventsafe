import type { OrgEventStatus } from "../enums";
import { APPROVER, DocRow } from "./common";
import { Company } from "./company";
import { DemoClock } from "./time";

export class OrgEvent {
  id!: string;
  name!: string;
  type?: string;
  description?: string;
  date!: string;
  jur!: string;
  submittedBy!: string;
  company!: Company;
  status!: OrgEventStatus;
  approvedAt?: string;
  approvedBy?: string;
  organizerSignedAt?: string;
  certificateId?: string;
  documents?: DocRow[];

  constructor(init: any) {
    Object.assign(this, init);
    this.company =
      init.company instanceof Company
        ? init.company
        : new Company({ name: init.company?.name ?? init.company });
    this.documents = init.documents?.map((doc: any) => new DocRow(doc));
  }


  transitionTo(status: OrgEventStatus): OrgEvent {
    return new OrgEvent({ ...this, status });
  }

  clearForRelease(): OrgEvent {
    const stamp = DemoClock.nowStamp();
    return new OrgEvent({
      ...this,
      status: "CLEARED",
      approvedAt: stamp,
      approvedBy: APPROVER,
      organizerSignedAt: this.organizerSignedAt ?? stamp,
      certificateId:
        this.certificateId ?? this.id.replace(/^EVT-/, "CERT-"),
    });
  }
}
