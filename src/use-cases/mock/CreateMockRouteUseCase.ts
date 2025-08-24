import { MockRoute } from '@/domain/entities/MockRoute';
import { CollectionRepository } from '@/ports/repositories/CollectionRepository';
import { MockRouteRepository } from '@/ports/repositories/MockRouteRepository';

export class CreateMockRouteUseCase {
  constructor(
    private mockRouteRepository: MockRouteRepository,
    private collectionRepository: CollectionRepository
  ) {}

  async execute(
    data: {
      collectionId: string;
      method: string;
      path: string;
      status?: number;
      delayMs?: number;
      headersJson?: string;
      bodyTemplate?: string;
      enabled?: boolean;
    },
    userId: string
  ): Promise<MockRoute> {
    const collection = await this.collectionRepository.findById(
      data.collectionId
    );
    if (!collection) {
      throw new Error('Collection not found');
    }

    if (collection.ownerId !== userId) {
      throw new Error('Not authorized to create mocks in this collection');
    }

    const route = MockRoute.create({
      id: this.generateId(),
      ...data,
    });

    return this.mockRouteRepository.create(route);
  }

  private generateId(): string {
    return 'route_' + Math.random().toString(36).substring(2, 15);
  }
}
