type AuditKindValue = "SUBMIT" | "ASSIGN" | "CONFIRM" | "VERIFY" | "REJECT" | "APPROVE" | "PUBLISH" | "UPDATE" | "CERTIFICATE";
export const AuditKind: { readonly SUBMIT: "SUBMIT"; readonly ASSIGN: "ASSIGN"; readonly CONFIRM: "CONFIRM"; readonly VERIFY: "VERIFY"; readonly REJECT: "REJECT"; readonly APPROVE: "APPROVE"; readonly PUBLISH: "PUBLISH"; readonly UPDATE: "UPDATE"; readonly CERTIFICATE: "CERTIFICATE" } = {
  SUBMIT: "SUBMIT",
  ASSIGN: "ASSIGN",
  CONFIRM: "CONFIRM",
  VERIFY: "VERIFY",
  REJECT: "REJECT",
  APPROVE: "APPROVE",
  PUBLISH: "PUBLISH",
  UPDATE: "UPDATE",
  CERTIFICATE: "CERTIFICATE",
};
export type AuditKind = AuditKindValue;
