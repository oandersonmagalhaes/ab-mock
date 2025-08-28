import { MockRoute } from '@/domain/entities/MockRoute';
import { MockRule } from '@/domain/entities/MockRule';
import { NotFoundError, UnauthorizedError } from '@/domain/errors';
import { CollectionRepository } from '@/ports/repositories/CollectionRepository';
import { MockRouteRepository } from '@/ports/repositories/MockRouteRepository';
import { MockRuleRepository } from '@/ports/repositories/MockRuleRepository';

export class CreateMockRouteUseCase {
  constructor(
    private mockRouteRepository: MockRouteRepository,
    private collectionRepository: CollectionRepository,
    private mockRuleRepository: MockRuleRepository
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
      throw new NotFoundError('Collection not found');
    }

    if (collection.ownerId !== userId) {
      throw new UnauthorizedError(
        'Not authorized to create mocks in this collection'
      );
    }

    const route = MockRoute.create({
      id: this.generateId(),
      ...data,
    });

    const createdRoute = await this.mockRouteRepository.create(route);
    // Create a default rule for the mock route
    const defaultRule = MockRule.create({
      id: this.generateRuleId(),
      routeId: createdRoute.id,
      name: 'Default Rule',
      order: 0,
      enabled: true,
      whenJson: '{}',
      status: data.status ?? 200,
      delayMs: data.delayMs ?? 0,
      headersJson: data.headersJson ?? '{"content-type":"application/json"}',
      bodyTemplate: data.bodyTemplate ?? '{"message":"Success"}',
      proxyEnabled: false,
    });

    await this.mockRuleRepository.create(defaultRule);

    return createdRoute;
  }

  private generateId(): string {
    return crypto.randomUUID();
  }

  private generateRuleId(): string {
    return crypto.randomUUID();
  }
}
