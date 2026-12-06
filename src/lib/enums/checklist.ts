type BuilderStatusValue = "DRAFT" | "PENDING" | "APPROVED";
export const BuilderStatus: { readonly DRAFT: "DRAFT"; readonly PENDING: "PENDING"; readonly APPROVED: "APPROVED" } = {
  DRAFT: "DRAFT",
  PENDING: "PENDING",
  APPROVED: "APPROVED",
};
export type BuilderStatus = BuilderStatusValue;

type VersionStatusValue = "DRAFT" | "EFFECTIVE" | "PENDING_APPROVAL" | "REJECTED" | "SUPERSEDED";
export const VersionStatus: { readonly DRAFT: "DRAFT"; readonly EFFECTIVE: "EFFECTIVE"; readonly PENDING_APPROVAL: "PENDING_APPROVAL"; readonly REJECTED: "REJECTED"; readonly SUPERSEDED: "SUPERSEDED" } = {
  DRAFT: "DRAFT",
  EFFECTIVE: "EFFECTIVE",
  PENDING_APPROVAL: "PENDING_APPROVAL",
  REJECTED: "REJECTED",
  SUPERSEDED: "SUPERSEDED",
};
export type VersionStatus = VersionStatusValue;

type OrgItemStateValue = "NOT_CONFIRMED" | "CONFIRMED" | "VERIFIED" | "REJECTED";
export const OrgItemState: { readonly NOT_CONFIRMED: "NOT_CONFIRMED"; readonly CONFIRMED: "CONFIRMED"; readonly VERIFIED: "VERIFIED"; readonly REJECTED: "REJECTED" } = {
  NOT_CONFIRMED: "NOT_CONFIRMED",
  CONFIRMED: "CONFIRMED",
  VERIFIED: "VERIFIED",
  REJECTED: "REJECTED",
};
export type OrgItemState = OrgItemStateValue;
