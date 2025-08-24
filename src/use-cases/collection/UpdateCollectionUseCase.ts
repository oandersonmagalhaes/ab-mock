import { Collection } from '@/domain/entities/Collection';
import { CollectionRepository } from '@/ports/repositories/CollectionRepository';

export class UpdateCollectionUseCase {
  constructor(private collectionRepository: CollectionRepository) {}

  async execute(
    id: string,
    data: {
      name?: string;
      imageUrl?: string;
    },
    userId: string
  ): Promise<Collection> {
    const collection = await this.collectionRepository.findById(id);
    if (!collection) {
      throw new Error('Collection not found');
    }

    if (collection.ownerId !== userId) {
      throw new Error('Not authorized to update this collection');
    }

    const updatedCollection = collection.updateDetails(
      data.name || collection.name,
      data.imageUrl
    );

    return this.collectionRepository.update(updatedCollection);
  }
}
