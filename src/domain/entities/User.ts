export class User {
  constructor(
    public readonly id: string,
    public readonly email: string,
    public readonly name?: string,
    public readonly image?: string,
    public readonly emailVerified?: Date
  ) {}

  static create(data: {
    id: string;
    email: string;
    name?: string;
    image?: string;
    emailVerified?: Date;
  }): User {
    return new User(
      data.id,
      data.email,
      data.name,
      data.image,
      data.emailVerified
    );
  }
}
