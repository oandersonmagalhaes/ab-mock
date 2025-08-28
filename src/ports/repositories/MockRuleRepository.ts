import { MockRule } from '@/domain/entities/MockRule';

export interface MockRuleRepository {
  findById(id: string): Promise<MockRule | null>;
  findByRoute(routeId: string): Promise<MockRule[]>;
  create(rule: MockRule): Promise<MockRule>;
  update(rule: MockRule): Promise<MockRule>;
  delete(id: string): Promise<void>;
  findByRoutes(routeIds: string[]): Promise<MockRule[]>;
}
