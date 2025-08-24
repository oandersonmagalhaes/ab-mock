import { MockRule } from '@/domain/entities/MockRule';
import { CollectionRepository } from '@/ports/repositories/CollectionRepository';
import { MockRouteRepository } from '@/ports/repositories/MockRouteRepository';
import { MockRuleRepository } from '@/ports/repositories/MockRuleRepository';

export class UpdateMockRuleUseCase {
  constructor(
    private mockRuleRepository: MockRuleRepository,
    private mockRouteRepository: MockRouteRepository,
    private collectionRepository: CollectionRepository
  ) {}

  async execute(
    ruleId: string,
    data: {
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
    const rule = await this.mockRuleRepository.findById(ruleId);
    if (!rule) {
      throw new Error('Rule not found');
    }

    // Verificar autorização
    const mockRoute = await this.mockRouteRepository.findById(rule.routeId);
    if (!mockRoute) {
      throw new Error('Associated mock route not found');
    }

    const collection = await this.collectionRepository.findById(
      mockRoute.collectionId
    );
    if (!collection || collection.ownerId !== userId) {
      throw new Error('Not authorized to update this rule');
    }

    // Atualizar a regra
    const updatedRule = rule.updateConfiguration(data);
    return this.mockRuleRepository.update(updatedRule);
  }
}
