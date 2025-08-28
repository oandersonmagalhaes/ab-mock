import { MockRoute } from '@/domain/entities/MockRoute';
import { NotFoundError, UnauthorizedError } from '@/domain/errors';
import { CollectionRepository } from '@/ports/repositories/CollectionRepository';
import { MockRouteRepository } from '@/ports/repositories/MockRouteRepository';

export class GetMockRoutesUseCase {
  constructor(
    private mockRouteRepository: MockRouteRepository,
    private collectionRepository: CollectionRepository
  ) {}

  async execute(collectionId: string, userId?: string): Promise<MockRoute[]> {
    const collection = await this.collectionRepository.findById(collectionId);
    if (!collection) {
      throw new NotFoundError('Collection not found');
    }

    if (userId && collection.ownerId !== userId && collection.isPrivate) {
      throw new UnauthorizedError(
        'Not authorized to view mocks for this collection'
      );
    }

    return this.mockRouteRepository.findByCollection(collectionId);
  }
}
