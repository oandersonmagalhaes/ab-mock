import { MockRequest } from '@/domain/value-objects/MatchResult';
import { DomainError } from '@/domain/errors';
import { CreateMockRouteUseCase } from '@/use-cases/mock/CreateMockRouteUseCase';
import { DeleteMockRouteUseCase } from '@/use-cases/mock/DeleteMockRouteUseCase';
import { GetMockRouteByIdUseCase } from '@/use-cases/mock/GetMockRouteByIdUseCase';
import { GetMockRoutesUseCase } from '@/use-cases/mock/GetMockRoutesUseCase';
import { ProcessMockRequestUseCase } from '@/use-cases/mock/ProcessMockRequestUseCase';
import { UpdateMockRouteUseCase } from '@/use-cases/mock/UpdateMockRouteUseCase';
import { CreateMockRuleUseCase } from '@/use-cases/rule/CreateMockRuleUseCase';
import { NextRequest, NextResponse } from 'next/server';
import { AuthorizationHelper } from '../helpers/AuthorizationHelper';

export class MockController {
  constructor(
    private createMockRouteUseCase: CreateMockRouteUseCase,
    private deleteMockRouteUseCase: DeleteMockRouteUseCase,
    private getMockRouteByIdUseCase: GetMockRouteByIdUseCase,
    private getMockRoutesUseCase: GetMockRoutesUseCase,
    private updateMockRouteUseCase: UpdateMockRouteUseCase,
    private processMockRequestUseCase: ProcessMockRequestUseCase,
    private createMockRuleUseCase: CreateMockRuleUseCase,
    private authorizationHelper: AuthorizationHelper
  ) {}

  async createMockRoute(req: NextRequest): Promise<NextResponse> {
    try {
      const user = await this.authorizationHelper.requireAuth(
        req,
        'mock',
        'create'
      );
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
        user.id
      );

      return NextResponse.json(route, { status: 201 });
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getMockRoutes(req: NextRequest): Promise<NextResponse> {
    try {
      const url = new URL(req.url);
      const collectionId = url.searchParams.get('collection');

      if (!collectionId) {
        return NextResponse.json(
          { error: 'collection_required' },
          { status: 400 }
        );
      }

      const user = await this.authorizationHelper.requireAuth(
        req,
        'mock',
        'read'
      );
      const routes = await this.getMockRoutesUseCase.execute(
        collectionId,
        user.id
      );

      const routesResponse = routes.map(route => ({
        id: route.id,
        collectionId: route.collectionId,
        method: route.method,
        path: route.path,
        status: route.status,
        delayMs: route.delayMs,
        headersJson: route.headersJson,
        bodyTemplate: route.bodyTemplate,
        enabled: route.enabled,
        version: route.version,
        createdAt: route.createdAt.toISOString(),
        updatedAt: route.updatedAt.toISOString(),
      }));

      return NextResponse.json(routesResponse);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getMockRouteById(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
  ): Promise<NextResponse> {
    try {
      const { id } = await params;
      const user = await this.authorizationHelper.requireAuth(
        req,
        'mock',
        'read'
      );
      const route = await this.getMockRouteByIdUseCase.execute(id, user.id);

      if (!route) {
        return NextResponse.json({ error: 'not found' }, { status: 404 });
      }

      const routeResponse = {
        id: route.id,
        collectionId: route.collectionId,
        method: route.method,
        path: route.path,
        status: route.status,
        delayMs: route.delayMs,
        headersJson: route.headersJson,
        bodyTemplate: route.bodyTemplate,
        enabled: route.enabled,
        version: route.version,
        createdAt: route.createdAt.toISOString(),
        updatedAt: route.updatedAt.toISOString(),
      };

      const response = NextResponse.json(routeResponse);
      response.headers.set('ETag', `"${route.version}"`);
      return response;
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updateMockRoute(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
  ): Promise<NextResponse> {
    try {
      const { id } = await params;
      const user = await this.authorizationHelper.requireAuth(
        req,
        'mock',
        'update'
      );
      const body = await req.json();
      const route = await this.updateMockRouteUseCase.execute(
        id,
        {
          method: body.method,
          path: body.path,
          status: body.status,
          delayMs: body.delayMs,
          headersJson: body.headersJson,
          bodyTemplate: body.bodyTemplate,
          enabled: body.enabled,
        },
        user.id
      );

      return NextResponse.json(route);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async deleteMockRoute(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
  ): Promise<NextResponse> {
    try {
      const { id } = await params;
      const user = await this.authorizationHelper.requireAuth(
        req,
        'mock',
        'delete'
      );

      await this.deleteMockRouteUseCase.execute(id, user.id);

      return NextResponse.json({ ok: true });
    } catch (error) {
      return this.handleError(error);
    }
  }

  async processMockRequest(
    req: NextRequest,
    { params }: { params: Promise<{ mockId: string; path: string[] }> }
  ): Promise<NextResponse> {
    try {
      // Await params to comply with Next.js App Router requirements
      const resolvedParams = await params;

      const mockRequest = MockRequest.create({
        method: req.method,
        path: '/' + (resolvedParams.path?.join('/') || ''),
        headers: this.extractHeaders(req),
        body: await this.extractBody(req),
        query: this.extractQuery(req),
      });

      const response = await this.processMockRequestUseCase.execute(
        mockRequest,
        resolvedParams.mockId
      );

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
      const user = await this.authorizationHelper.requireAuth(
        req,
        'mock',
        'create'
      );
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
        user.id
      );

      return NextResponse.json(rule, { status: 201 });
    } catch (error) {
      return this.handleError(error);
    }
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
    if (error instanceof DomainError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.statusCode }
      );
    }
    if (error instanceof Error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
