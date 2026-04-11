import { DomainError } from '@/domain/errors';
import { CreateCollectionUseCase } from '@/use-cases/collection/CreateCollectionUseCase';
import { GetUserCollectionsUseCase } from '@/use-cases/collection/GetUserCollectionsUseCase';
import { UpdateCollectionUseCase } from '@/use-cases/collection/UpdateCollectionUseCase';
import { GenerateSwaggerUseCase } from '@/use-cases/swagger/GenerateSwaggerUseCase';
import { NextRequest, NextResponse } from 'next/server';
import { AuthorizationHelper } from '../helpers/AuthorizationHelper';
import { GetCollectionByIdUseCase } from '@/use-cases/collection/GetCollectionByIdUseCase';

export class CollectionController {
  constructor(
    private getCollectionByIdUseCase: GetCollectionByIdUseCase,
    private createCollectionUseCase: CreateCollectionUseCase,
    private getUserCollectionsUseCase: GetUserCollectionsUseCase,
    private updateCollectionUseCase: UpdateCollectionUseCase,
    private generateSwaggerUseCase: GenerateSwaggerUseCase,
    private authorizationHelper: AuthorizationHelper
  ) {}

  async createCollection(req: NextRequest): Promise<NextResponse> {
    try {
      const user = await this.authorizationHelper.requireAuth(
        req,
        'collection',
        'create'
      );
      const body = await req.json();

      const collection = await this.createCollectionUseCase.execute({
        name: body.name,
        slug: body.slug,
        ownerId: user.id,
        imageUrl: body.imageUrl,
        isPrivate: body.isPrivate,
      });

      return NextResponse.json(collection, { status: 201 });
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getUserCollections(req: NextRequest): Promise<NextResponse> {
    try {
      const user = await this.authorizationHelper.requireAuth(
        req,
        'collection',
        'read'
      );
      const collections = await this.getUserCollectionsUseCase.execute(user.id);
      return NextResponse.json(collections);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getCollection(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
  ): Promise<NextResponse> {
    try {
      const { id } = await params;
      const user = await this.authorizationHelper.requireAuth(
        req,
        'collection',
        'read'
      );
      const collection = await this.getCollectionByIdUseCase.execute(
        id,
        user.id
      );
      return NextResponse.json(collection);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updateCollection(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
  ): Promise<NextResponse> {
    try {
      const { id } = await params;
      const user = await this.authorizationHelper.requireAuth(
        req,
        'collection',
        'update'
      );
      const body = await req.json();

      const collection = await this.updateCollectionUseCase.execute(
        id,
        {
          name: body.name,
          imageUrl: body.imageUrl,
        },
        user.id
      );
      return NextResponse.json(collection);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async generateSwagger(
    req: NextRequest,
    context: { params: Promise<{ id: string }> }
  ): Promise<NextResponse> {
    try {
      const user = await this.authorizationHelper.requireAuth(
        req,
        'collection',
        'read'
      );
      const params = await context.params;
      const swagger = await this.generateSwaggerUseCase.execute(
        params.id,
        user.id
      );
      return NextResponse.json(swagger);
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
      if (error.message === 'Unauthorized') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      if (error.message === 'Insufficient permissions') {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
