import type { Role } from "../enums";
import type { SeedState } from "./state";
import { Company } from "./company";

export class User {
  email!: string;
  initials!: string;
  name!: string;
  role!: Role;

  constructor(init: any) {
    Object.assign(this, init);
  }

  get roleName(): string {
    const names: Record<Role, string> = {
      CONTENT_SPECIALIST: "Content Specialist",
      EVENT_ORGANIZER: "Event Organizer",
      COMPLIANCE_OFFICER: "Compliance Officer",
    };
    return names[this.role];
  }


  static fromRole(users: Record<string, User>, role: string | null): User | null {
    return role ? (users[role] ?? null) : null;
  }

  static findByEmail(users: Record<string, User>, email: string): User | null {
    const normalised = email.trim().toLowerCase();
    return Object.values(users).find((row) => row.email.toLowerCase() === normalised) ?? null;
  }

  static login(state: SeedState, email: string, users: Record<string, User>): LoginResult {
    const user = User.findByEmail(users, email);
    const role = user ? user.role : "CONTENT_SPECIALIST";
    return new LoginResult({ state: { ...state, role }, role });
  }

  static logout(state: SeedState): SeedState {
    return { ...state, role: null };
  }

  static clearNotifications(state: SeedState): SeedState {
    if (!state.role) return state;
    return { ...state, notifications: { ...state.notifications, [state.role]: [] } };
  }
}

export class ContentSpecialist extends User {
  constructor(init: any) {
    super(init);
  }
}

export class ComplianceOfficer extends User {
  constructor(init: any) {
    super(init);
  }
}

export class EventOrganizer extends User {
  company?: Company;

  constructor(init: any) {
    super(init);
    this.company =
      init.company instanceof Company
        ? init.company
        : init.company
          ? new Company({ name: init.company?.name ?? init.company })
          : undefined;
  }
}



export class LoginResult {
  state!: SeedState;
  role!: Role;

  constructor(init: any) {
    Object.assign(this, init);
  }
}

