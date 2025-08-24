import { MockRule } from '@/domain/entities/MockRule';
import { CollectionRepository } from '@/ports/repositories/CollectionRepository';
import { MockRouteRepository } from '@/ports/repositories/MockRouteRepository';
import { MockRuleRepository } from '@/ports/repositories/MockRuleRepository';

export class GetRuleByIdUseCase {
  constructor(
    private mockRuleRepository: MockRuleRepository,
    private mockRouteRepository: MockRouteRepository,
    private collectionRepository: CollectionRepository
  ) {}

  async execute(ruleId: string, userId?: string): Promise<MockRule> {
    const rule = await this.mockRuleRepository.findById(ruleId);
    if (!rule) {
      throw new Error('Rule not found');
    }

    if (userId) {
      const mockRoute = await this.mockRouteRepository.findById(rule.routeId);
      if (!mockRoute) {
        throw new Error('Associated mock route not found');
      }

      const collection = await this.collectionRepository.findById(
        mockRoute.collectionId
      );
      if (!collection || collection.ownerId !== userId) {
        throw new Error('Not authorized to view this rule');
      }
    }

    return rule;
  }
}
