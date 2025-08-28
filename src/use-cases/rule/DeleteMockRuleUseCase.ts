import { CollectionRepository } from '@/ports/repositories/CollectionRepository';
import { MockRouteRepository } from '@/ports/repositories/MockRouteRepository';
import { MockRuleRepository } from '@/ports/repositories/MockRuleRepository';

export class DeleteMockRuleUseCase {
  constructor(
    private mockRuleRepository: MockRuleRepository,
    private mockRouteRepository: MockRouteRepository,
    private collectionRepository: CollectionRepository
  ) {}

  async execute(ruleId: string, userId: string): Promise<void> {
    const rule = await this.mockRuleRepository.findById(ruleId);
    if (!rule) {
      throw new Error('Rule not found');
    }

    const mockRoute = await this.mockRouteRepository.findById(rule.routeId);
    if (!mockRoute) {
      throw new Error('Associated mock route not found');
    }

    const collection = await this.collectionRepository.findById(
      mockRoute.collectionId
    );
    if (!collection || collection.ownerId !== userId) {
      throw new Error('Not authorized to delete this rule');
    }

    await this.mockRuleRepository.delete(ruleId);
  }
}
