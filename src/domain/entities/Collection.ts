export class Collection {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly slug: string,
    public readonly ownerId?: string,
    public readonly imageUrl?: string,
    public readonly isPrivate: boolean = true,
    public readonly createdAt: Date = new Date(),
    public readonly updatedAt: Date = new Date()
  ) {}

  static create(data: {
    id: string;
    name: string;
    slug: string;
    ownerId?: string;
    imageUrl?: string;
    isPrivate?: boolean;
  }): Collection {
    return new Collection(
      data.id,
      data.name,
      data.slug,
      data.ownerId,
      data.imageUrl,
      data.isPrivate ?? true
    );
  }

  updateDetails(name: string, imageUrl?: string): Collection {
    return new Collection(
      this.id,
      name,
      this.slug,
      this.ownerId,
      imageUrl,
      this.isPrivate,
      this.createdAt,
      new Date()
    );
  }
}
