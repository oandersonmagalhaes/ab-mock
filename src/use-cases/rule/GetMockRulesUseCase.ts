import { MockRule } from '@/domain/entities/MockRule';
import { CollectionRepository } from '@/ports/repositories/CollectionRepository';
import { MockRouteRepository } from '@/ports/repositories/MockRouteRepository';
import { MockRuleRepository } from '@/ports/repositories/MockRuleRepository';

export class GetMockRulesUseCase {
  constructor(
    private mockRuleRepository: MockRuleRepository,
    private mockRouteRepository: MockRouteRepository,
    private collectionRepository: CollectionRepository
  ) {}

  async execute(mockId: string, userId?: string): Promise<MockRule[]> {
    const mockRoute = await this.mockRouteRepository.findById(mockId);
    if (!mockRoute) {
      throw new Error('Mock route not found');
    }

    if (userId) {
      const collection = await this.collectionRepository.findById(
        mockRoute.collectionId
      );
      if (!collection) {
        throw new Error('Collection not found');
      }

      if (collection.ownerId !== userId && collection.isPrivate) {
        throw new Error('Not authorized to view rules for this mock');
      }
    }

    return this.mockRuleRepository.findByRoute(mockId);
  }
}
