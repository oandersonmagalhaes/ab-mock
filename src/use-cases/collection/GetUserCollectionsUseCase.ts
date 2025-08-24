import { Collection } from '@/domain/entities/Collection';
import { CollectionRepository } from '@/ports/repositories/CollectionRepository';

export class GetUserCollectionsUseCase {
  constructor(private collectionRepository: CollectionRepository) {}

  async execute(userId: string): Promise<Collection[]> {
    return this.collectionRepository.findByOwner(userId);
  }
}
