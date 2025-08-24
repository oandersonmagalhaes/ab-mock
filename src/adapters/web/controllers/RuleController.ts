import { MockRule } from '@/domain/entities/MockRule';
import { CreateMockRuleUseCase } from '@/use-cases/rule/CreateMockRuleUseCase';
import { DeleteMockRuleUseCase } from '@/use-cases/rule/DeleteMockRuleUseCase';
import { GetMockRulesUseCase } from '@/use-cases/rule/GetMockRulesUseCase';
import { GetNextRuleOrderUseCase } from '@/use-cases/rule/GetNextRuleOrderUseCase';
import { GetRuleByIdUseCase } from '@/use-cases/rule/GetRuleByIdUseCase';
import { UpdateMockRuleUseCase } from '@/use-cases/rule/UpdateMockRuleUseCase';
import { NextRequest, NextResponse } from 'next/server';

export class RuleController {
  constructor(
    private getMockRulesUseCase: GetMockRulesUseCase,
    private getRuleByIdUseCase: GetRuleByIdUseCase,
    private createMockRuleUseCase: CreateMockRuleUseCase,
    private updateMockRuleUseCase: UpdateMockRuleUseCase,
    private deleteMockRuleUseCase: DeleteMockRuleUseCase,
    private getNextRuleOrderUseCase: GetNextRuleOrderUseCase
  ) {}

  async getMockRules(
    req: NextRequest,
    params: { id: string }
  ): Promise<NextResponse> {
    try {
      const userId = this.extractUserId(req);
      const rules = await this.getMockRulesUseCase.execute(params.id, userId);

      const rulesResponse = rules.map((rule: MockRule) => ({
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
        createdAt: rule.createdAt.toISOString(),
        updatedAt: rule.updatedAt.toISOString(),
      }));

      return NextResponse.json(rulesResponse);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async createMockRule(
    req: NextRequest,
    params: { id: string }
  ): Promise<NextResponse> {
    try {
      const userId = this.extractUserId(req);
      const body = await req.json();

      const order =
        body.order ?? (await this.getNextRuleOrderUseCase.execute(params.id));

      const rule = await this.createMockRuleUseCase.execute(
        {
          routeId: params.id,
          name: body.name || '',
          order,
          enabled: body.enabled ?? true,
          whenJson: body.whenJson || '{}',
          status: body.status ?? 200,
          delayMs: body.delayMs ?? 0,
          headersJson: body.headersJson || '{}',
          bodyTemplate: body.bodyTemplate || '{}',
          proxyURL: body.proxyURL,
          proxyEnabled: body.proxyEnabled ?? false,
        },
        userId
      );

      const ruleResponse = {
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
        createdAt: rule.createdAt.toISOString(),
        updatedAt: rule.updatedAt.toISOString(),
      };

      return NextResponse.json(ruleResponse, { status: 201 });
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getRuleById(
    req: NextRequest,
    params: { ruleId: string }
  ): Promise<NextResponse> {
    try {
      const userId = this.extractUserId(req);
      const rule = await this.getRuleByIdUseCase.execute(params.ruleId, userId);

      const ruleResponse = {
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
        createdAt: rule.createdAt.toISOString(),
        updatedAt: rule.updatedAt.toISOString(),
      };

      return NextResponse.json(ruleResponse);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updateRule(
    req: NextRequest,
    params: { ruleId: string }
  ): Promise<NextResponse> {
    try {
      const userId = this.extractUserId(req);
      const body = await req.json();

      const rule = await this.updateMockRuleUseCase.execute(
        params.ruleId,
        {
          name: body.name,
          order: body.order,
          enabled: body.enabled,
          whenJson: body.whenJson,
          status: body.status,
          delayMs: body.delayMs,
          headersJson: body.headersJson,
          bodyTemplate: body.bodyTemplate,
          proxyURL: body.proxyURL,
          proxyEnabled: body.proxyEnabled,
        },
        userId
      );

      const ruleResponse = {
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
        createdAt: rule.createdAt.toISOString(),
        updatedAt: rule.updatedAt.toISOString(),
      };

      return NextResponse.json(ruleResponse);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async deleteRule(
    req: NextRequest,
    params: { ruleId: string }
  ): Promise<NextResponse> {
    try {
      const userId = this.extractUserId(req);
      await this.deleteMockRuleUseCase.execute(params.ruleId, userId);

      return NextResponse.json({ ok: true });
    } catch (error) {
      return this.handleError(error);
    }
  }

  private extractUserId(req: NextRequest): string {
    const authHeader = req.headers.get('authorization');
    if (!authHeader) {
      throw new Error('Unauthorized');
    }
    return 'user-id';
  }

  private handleError(error: unknown): NextResponse {
    if (error instanceof Error) {
      if (error.message.includes('not found')) {
        return NextResponse.json({ error: 'not found' }, { status: 404 });
      }
      if (error.message.includes('Not authorized')) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
      if (error.message === 'Unauthorized') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
