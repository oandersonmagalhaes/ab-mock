import { MockRule } from '@/domain/entities/MockRule';
import { MockRuleRepository } from '@/ports/repositories/MockRuleRepository';
import { PrismaClient } from '@prisma/client';

export class PrismaMockRuleRepository implements MockRuleRepository {
  constructor(private prisma: PrismaClient) {}

  async findById(id: string): Promise<MockRule | null> {
    const rule = await this.prisma.mockRule.findUnique({ where: { id } });
    return rule ? this.mapToDomain(rule) : null;
  }

  async findByRoute(routeId: string): Promise<MockRule[]> {
    const rules = await this.prisma.mockRule.findMany({
      where: { routeId },
      orderBy: { order: 'asc' },
    });
    return rules.map(this.mapToDomain);
  }

  async create(rule: MockRule): Promise<MockRule> {
    const created = await this.prisma.mockRule.create({
      data: {
        id: rule.id,
        routeId: rule.routeId,
        name: rule.name,
        order: rule.order,
        enabled: rule.enabled,
        whenJson: rule.whenJson,
        status: rule.status,
        delayMs: rule.delayMs,
        headersJson: rule.headersJson,
        bodyTemplate: rule.bodyTemplate,
        proxyURL: rule.proxyURL,
        proxyEnabled: rule.proxyEnabled,
      },
    });
    return this.mapToDomain(created);
  }

  async update(rule: MockRule): Promise<MockRule> {
    const updated = await this.prisma.mockRule.update({
      where: { id: rule.id },
      data: {
        name: rule.name,
        order: rule.order,
        enabled: rule.enabled,
        whenJson: rule.whenJson,
        status: rule.status,
        delayMs: rule.delayMs,
        headersJson: rule.headersJson,
        bodyTemplate: rule.bodyTemplate,
        proxyURL: rule.proxyURL,
        proxyEnabled: rule.proxyEnabled,
        updatedAt: rule.updatedAt,
      },
    });
    return this.mapToDomain(updated);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.mockRule.delete({ where: { id } });
  }

  async findByRoutes(routeIds: string[]): Promise<MockRule[]> {
    const rules = await this.prisma.mockRule.findMany({
      where: { routeId: { in: routeIds } },
      orderBy: { order: 'asc' },
    });
    return rules.map(this.mapToDomain);
  }

  private mapToDomain(prismaRule: any): MockRule {
    return MockRule.create({
      id: prismaRule.id,
      routeId: prismaRule.routeId,
      name: prismaRule.name,
      order: prismaRule.order,
      enabled: prismaRule.enabled,
      whenJson: prismaRule.whenJson,
      status: prismaRule.status,
      delayMs: prismaRule.delayMs,
      headersJson: prismaRule.headersJson,
      bodyTemplate: prismaRule.bodyTemplate,
      proxyURL: prismaRule.proxyURL,
      proxyEnabled: prismaRule.proxyEnabled,
    });
  }
}
