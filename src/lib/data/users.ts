// @ts-nocheck
import { ContentSpecialist, ComplianceOfficer, EventOrganizer } from "../models/user";

export const USERS: {
  CONTENT_SPECIALIST: ContentSpecialist;
  EVENT_ORGANIZER: EventOrganizer;
  COMPLIANCE_OFFICER: ComplianceOfficer;
} = {
  CONTENT_SPECIALIST: new ContentSpecialist({
    email: "priya.lim@civicagov.com",
    initials: "PL",
    name: "Priya Lim",
    role: "CONTENT_SPECIALIST",
  }),
  EVENT_ORGANIZER: new EventOrganizer({
    email: "daniel.ong@paceevents.com.my",
    initials: "DO",
    name: "Daniel Ong",
    role: "EVENT_ORGANIZER",
    company: "Pace Events Sdn Bhd",
  }),
  COMPLIANCE_OFFICER: new ComplianceOfficer({
    email: "aisha.rahman@civicagov.com",
    initials: "AR",
    name: "Aisha Rahman",
    role: "COMPLIANCE_OFFICER",
  }),
};

