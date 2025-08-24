import { MockRequest } from '@/domain/value-objects/MatchResult';
import { CreateMockRouteUseCase } from '@/use-cases/mock/CreateMockRouteUseCase';
import { ProcessMockRequestUseCase } from '@/use-cases/mock/ProcessMockRequestUseCase';
import { UpdateMockRouteUseCase } from '@/use-cases/mock/UpdateMockRouteUseCase';
import { CreateMockRuleUseCase } from '@/use-cases/rule/CreateMockRuleUseCase';
import { NextRequest, NextResponse } from 'next/server';

export class MockController {
  constructor(
    private createMockRouteUseCase: CreateMockRouteUseCase,
    private updateMockRouteUseCase: UpdateMockRouteUseCase,
    private processMockRequestUseCase: ProcessMockRequestUseCase,
    private createMockRuleUseCase: CreateMockRuleUseCase
  ) {}

  async createMockRoute(req: NextRequest): Promise<NextResponse> {
    try {
      const userId = this.extractUserId(req);
      const body = await req.json();

      const route = await this.createMockRouteUseCase.execute(
        {
          collectionId: body.collectionId,
          method: body.method,
          path: body.path,
          status: body.status,
          delayMs: body.delayMs,
          headersJson: body.headersJson,
          bodyTemplate: body.bodyTemplate,
          enabled: body.enabled,
        },
        userId
      );

      return NextResponse.json(route, { status: 201 });
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updateMockRoute(
    req: NextRequest,
    params: { id: string }
  ): Promise<NextResponse> {
    try {
      const userId = this.extractUserId(req);
      const body = await req.json();

      const route = await this.updateMockRouteUseCase.execute(
        params.id,
        {
          status: body.status,
          delayMs: body.delayMs,
          headersJson: body.headersJson,
          bodyTemplate: body.bodyTemplate,
          enabled: body.enabled,
        },
        userId
      );

      return NextResponse.json(route);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async processMockRequest(
    req: NextRequest,
    params: { slug: string[] }
  ): Promise<NextResponse> {
    try {
      const mockRequest = MockRequest.create({
        method: req.method,
        path: '/' + params.slug.join('/'),
        headers: this.extractHeaders(req),
        body: await this.extractBody(req),
        query: this.extractQuery(req),
      });

      const response =
        await this.processMockRequestUseCase.execute(mockRequest);

      if (!response) {
        return NextResponse.json(
          { error: 'No matching route found' },
          { status: 404 }
        );
      }

      if (response.delayMs > 0) {
        await new Promise(resolve => setTimeout(resolve, response.delayMs));
      }

      const nextResponse = new NextResponse(response.body, {
        status: response.status,
      });

      Object.entries(response.headers).forEach(([key, value]) => {
        nextResponse.headers.set(key, value);
      });

      return nextResponse;
    } catch (error) {
      return this.handleError(error);
    }
  }

  async createMockRule(req: NextRequest): Promise<NextResponse> {
    try {
      const userId = this.extractUserId(req);
      const body = await req.json();

      const rule = await this.createMockRuleUseCase.execute(
        {
          routeId: body.routeId,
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

      return NextResponse.json(rule, { status: 201 });
    } catch (error) {
      return this.handleError(error);
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  private extractUserId(req: NextRequest): string {
    return 'user-id';
  }

  private extractHeaders(req: NextRequest): Record<string, string> {
    const headers: Record<string, string> = {};
    req.headers.forEach((value, key) => {
      headers[key] = value;
    });
    return headers;
  }

  private extractQuery(req: NextRequest): Record<string, string> {
    const query: Record<string, string> = {};
    req.nextUrl.searchParams.forEach((value, key) => {
      query[key] = value;
    });
    return query;
  }

  private async extractBody(req: NextRequest): Promise<any> {
    try {
      const contentType = req.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        return await req.json();
      }
      if (contentType.includes('application/x-www-form-urlencoded')) {
        const formData = await req.formData();
        return Object.fromEntries(formData.entries());
      }
      return await req.text();
    } catch {
      return null;
    }
  }

  private handleError(error: unknown): NextResponse {
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
