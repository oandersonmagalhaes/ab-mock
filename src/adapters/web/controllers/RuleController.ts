import { MockRule } from '@/domain/entities/MockRule';
import { DomainError } from '@/domain/errors';
import { CreateMockRuleUseCase } from '@/use-cases/rule/CreateMockRuleUseCase';
import { DeleteMockRuleUseCase } from '@/use-cases/rule/DeleteMockRuleUseCase';
import { GetMockRulesUseCase } from '@/use-cases/rule/GetMockRulesUseCase';
import { GetNextRuleOrderUseCase } from '@/use-cases/rule/GetNextRuleOrderUseCase';
import { GetRuleByIdUseCase } from '@/use-cases/rule/GetRuleByIdUseCase';
import { UpdateMockRuleUseCase } from '@/use-cases/rule/UpdateMockRuleUseCase';
import { NextRequest, NextResponse } from 'next/server';
import { AuthorizationHelper } from '../helpers/AuthorizationHelper';

export class RuleController {
  constructor(
    private getMockRulesUseCase: GetMockRulesUseCase,
    private getRuleByIdUseCase: GetRuleByIdUseCase,
    private createMockRuleUseCase: CreateMockRuleUseCase,
    private updateMockRuleUseCase: UpdateMockRuleUseCase,
    private deleteMockRuleUseCase: DeleteMockRuleUseCase,
    private getNextRuleOrderUseCase: GetNextRuleOrderUseCase,
    private authorizationHelper: AuthorizationHelper
  ) {}

  async getMockRules(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
  ): Promise<NextResponse> {
    try {
      const { id } = await params;
      const user = await this.authorizationHelper.requireAuth(
        req,
        'rule',
        'read'
      );
      const rules = await this.getMockRulesUseCase.execute(id, user.id);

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
    { params }: { params: Promise<{ id: string }> }
  ): Promise<NextResponse> {
    try {
      const { id } = await params;
      const user = await this.authorizationHelper.requireAuth(
        req,
        'rule',
        'create'
      );
      const body = await req.json();

      const order =
        body.order ?? (await this.getNextRuleOrderUseCase.execute(id));

      const rule = await this.createMockRuleUseCase.execute(
        {
          routeId: id,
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
        user.id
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
    context: { params: Promise<{ ruleId: string }> }
  ): Promise<NextResponse> {
    try {
      const user = await this.authorizationHelper.requireAuth(
        req,
        'rule',
        'read'
      );
      const params = await context.params;
      const rule = await this.getRuleByIdUseCase.execute(
        params.ruleId,
        user.id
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

  async updateRule(
    req: NextRequest,
    context: { params: Promise<{ ruleId: string }> }
  ): Promise<NextResponse> {
    try {
      const user = await this.authorizationHelper.requireAuth(
        req,
        'rule',
        'update'
      );
      const body = await req.json();
      const params = await context.params;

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
        user.id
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
    context: { params: Promise<{ ruleId: string }> }
  ): Promise<NextResponse> {
    try {
      const user = await this.authorizationHelper.requireAuth(
        req,
        'rule',
        'delete'
      );
      const params = await context.params;
      await this.deleteMockRuleUseCase.execute(params.ruleId, user.id);

      return NextResponse.json({ ok: true });
    } catch (error) {
      return this.handleError(error);
    }
  }

  private handleError(error: unknown): NextResponse {
    if (error instanceof DomainError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.statusCode }
      );
    }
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
