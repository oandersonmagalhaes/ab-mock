import { MockRoute } from '@/domain/entities/MockRoute';
import { NotFoundError, UnauthorizedError } from '@/domain/errors';
import { CollectionRepository } from '@/ports/repositories/CollectionRepository';
import { MockRouteRepository } from '@/ports/repositories/MockRouteRepository';

export class GetMockRouteByIdUseCase {
  constructor(
    private mockRouteRepository: MockRouteRepository,
    private collectionRepository: CollectionRepository
  ) {}

  async execute(routeId: string, userId?: string): Promise<MockRoute | null> {
    const route = await this.mockRouteRepository.findById(routeId);
    if (!route) {
      return null;
    }

    if (userId) {
      const collection = await this.collectionRepository.findById(
        route.collectionId
      );
      if (!collection) {
        throw new NotFoundError('Collection not found');
      }

      if (collection.ownerId !== userId && collection.isPrivate) {
        throw new UnauthorizedError('Not authorized to view this mock');
      }
    }

    return route;
  }
}
