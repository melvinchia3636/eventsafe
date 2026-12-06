import type { Role } from "../enums";

export class RoleNavItem {
  label!: string;
  to!: string;
  icon!: string;
  /** Optional live count source rendered after the label. */
  badge?: "queue";
  /** Optional custom active-path check; defaults to the item path and its children. */
  match?: (pathname: string) => boolean;

  constructor(init: any) {
    Object.assign(this, init);
  }

  isActive(pathname: string): boolean {
    if (this.match) return this.match(pathname);
    const isRootPath = this.to.split("/").filter(Boolean).length <= 1;
    if (isRootPath) return pathname === this.to;
    return pathname === this.to || pathname.startsWith(`${this.to}/`);
  }
}

export class RoleConfig {
  name!: string;
  description!: string;
  nav!: RoleNavItem[];

  constructor(init: any) {
    Object.assign(this, init);
  }

  static get(
    configs: Record<Role, RoleConfig>,
    role: Role,
  ): RoleConfig {
    return configs[role];
  }

  static nav(
    configs: Record<Role, RoleConfig>,
    role: Role,
  ): RoleNavItem[] {
    return configs[role].nav;
  }

  static isNavItemActive(item: RoleNavItem, pathname: string): boolean {
    return item.isActive(pathname);
  }
}
