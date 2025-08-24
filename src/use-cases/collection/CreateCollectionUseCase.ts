import { Collection } from '@/domain/entities/Collection';
import { CollectionRepository } from '@/ports/repositories/CollectionRepository';

export class CreateCollectionUseCase {
  constructor(private collectionRepository: CollectionRepository) {}

  async execute(data: {
    name: string;
    slug: string;
    ownerId: string;
    imageUrl?: string;
    isPrivate?: boolean;
  }): Promise<Collection> {
    const existingCollection = await this.collectionRepository.findBySlug(
      data.slug
    );
    if (existingCollection) {
      throw new Error('Collection with this slug already exists');
    }

    const collection = Collection.create({
      id: this.generateId(),
      name: data.name,
      slug: data.slug,
      ownerId: data.ownerId,
      imageUrl: data.imageUrl,
      isPrivate: data.isPrivate,
    });

    return this.collectionRepository.create(collection);
  }

  private generateId(): string {
    return 'collection_' + Math.random().toString(36).substring(2, 15);
  }
}
