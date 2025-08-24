import { MockRuleRepository } from '@/ports/repositories/MockRuleRepository';

export class GetNextRuleOrderUseCase {
  constructor(private mockRuleRepository: MockRuleRepository) {}

  async execute(routeId: string): Promise<number> {
    const rules = await this.mockRuleRepository.findByRoute(routeId);
    if (rules.length === 0) {
      return 0;
    }

    const maxOrder = Math.max(...rules.map(r => r.order));
    return maxOrder + 1;
  }
}
