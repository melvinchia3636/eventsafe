export class Company {
  name!: string;

  constructor(init: any) {
    Object.assign(this, init);
  }
}
