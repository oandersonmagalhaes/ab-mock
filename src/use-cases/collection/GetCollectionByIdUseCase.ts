import { Collection } from '@/domain/entities/Collection';
import { NotFoundError, UnauthorizedError } from '@/domain/errors';
import { CollectionRepository } from '@/ports/repositories/CollectionRepository';

export class GetCollectionByIdUseCase {
  constructor(private collectionRepository: CollectionRepository) {}

  async execute(id: string, userId: string): Promise<Collection | null> {
    const collection = await this.collectionRepository.findById(id);
    if (!collection) {
      throw new NotFoundError('Collection not found');
    }

    if (collection.isPrivate && collection.ownerId !== userId) {
      throw new UnauthorizedError('Not authorized to view this collection');
    }

    return collection;
  }
}
