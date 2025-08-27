import { NotFoundError, UnauthorizedError } from '@/domain/errors';
import { CollectionRepository } from '@/ports/repositories/CollectionRepository';
import { MockRouteRepository } from '@/ports/repositories/MockRouteRepository';

export class DeleteMockRouteUseCase {
  constructor(
    private mockRouteRepository: MockRouteRepository,
    private collectionRepository: CollectionRepository
  ) {}

  async execute(routeId: string, userId: string): Promise<void> {
    const route = await this.mockRouteRepository.findById(routeId);
    if (!route) {
      throw new NotFoundError('Mock route not found');
    }

    const collection = await this.collectionRepository.findById(
      route.collectionId
    );
    if (!collection || collection.ownerId !== userId) {
      throw new UnauthorizedError('Not authorized to delete this mock route');
    }

    await this.mockRouteRepository.delete(routeId);
  }
}
