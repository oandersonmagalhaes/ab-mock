import { MockRoute } from '@/domain/entities/MockRoute';
import { NotFoundError, UnauthorizedError } from '@/domain/errors';
import { CollectionRepository } from '@/ports/repositories/CollectionRepository';
import { MockRouteRepository } from '@/ports/repositories/MockRouteRepository';

export class UpdateMockRouteUseCase {
  constructor(
    private mockRouteRepository: MockRouteRepository,
    private collectionRepository: CollectionRepository
  ) {}

  async execute(
    id: string,
    data: {
      status?: number;
      delayMs?: number;
      headersJson?: string;
      bodyTemplate?: string;
      enabled?: boolean;
      path?: string;
      method?: string;
    },
    userId: string
  ): Promise<MockRoute> {
    const route = await this.mockRouteRepository.findById(id);
    if (!route) {
      throw new NotFoundError('Mock route not found');
    }

    const collection = await this.collectionRepository.findById(
      route.collectionId
    );
    if (!collection || collection.ownerId !== userId) {
      throw new UnauthorizedError('Not authorized to update this mock');
    }

    const updatedRoute = route.updateConfiguration(data);
    return this.mockRouteRepository.update(updatedRoute);
  }
}
