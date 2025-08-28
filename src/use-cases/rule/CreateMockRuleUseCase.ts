import { MockRule } from '@/domain/entities/MockRule';
import { NotFoundError, UnauthorizedError } from '@/domain/errors';
import { CollectionRepository } from '@/ports/repositories/CollectionRepository';
import { MockRouteRepository } from '@/ports/repositories/MockRouteRepository';
import { MockRuleRepository } from '@/ports/repositories/MockRuleRepository';

export class CreateMockRuleUseCase {
  constructor(
    private mockRuleRepository: MockRuleRepository,
    private mockRouteRepository: MockRouteRepository,
    private collectionRepository: CollectionRepository
  ) {}

  async execute(
    data: {
      routeId: string;
      name?: string;
      order?: number;
      enabled?: boolean;
      whenJson?: string;
      status?: number;
      delayMs?: number;
      headersJson?: string;
      bodyTemplate?: string;
      proxyURL?: string;
      proxyEnabled?: boolean;
    },
    userId: string
  ): Promise<MockRule> {
    const route = await this.mockRouteRepository.findById(data.routeId);
    if (!route) {
      throw new NotFoundError('Route not found');
    }

    const collection = await this.collectionRepository.findById(
      route.collectionId
    );
    if (!collection || collection.ownerId !== userId) {
      throw new UnauthorizedError(
        'Not authorized to create rules for this route'
      );
    }

    const rule = MockRule.create({
      id: this.generateId(),
      ...data,
    });

    return this.mockRuleRepository.create(rule);
  }

  private generateId(): string {
    return crypto.randomUUID();
  }
}
