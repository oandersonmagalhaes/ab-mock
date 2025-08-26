import { Collection } from '@/domain/entities/Collection';
import { CollectionRepository } from '@/ports/repositories/CollectionRepository';

export class GetCollectionByIdUseCase {
  constructor(private collectionRepository: CollectionRepository) {}

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async execute(id: string, userId: string): Promise<Collection | null> {
    return this.collectionRepository.findById(id);
  }
}
