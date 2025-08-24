import { CreateCollectionUseCase } from '@/use-cases/collection/CreateCollectionUseCase';
import { GetUserCollectionsUseCase } from '@/use-cases/collection/GetUserCollectionsUseCase';
import { UpdateCollectionUseCase } from '@/use-cases/collection/UpdateCollectionUseCase';
import { GenerateSwaggerUseCase } from '@/use-cases/swagger/GenerateSwaggerUseCase';
import { NextRequest, NextResponse } from 'next/server';

export class CollectionController {
  constructor(
    private createCollectionUseCase: CreateCollectionUseCase,
    private getUserCollectionsUseCase: GetUserCollectionsUseCase,
    private updateCollectionUseCase: UpdateCollectionUseCase,
    private generateSwaggerUseCase: GenerateSwaggerUseCase
  ) {}

  async createCollection(req: NextRequest): Promise<NextResponse> {
    try {
      const userId = this.extractUserId(req);
      const body = await req.json();

      const collection = await this.createCollectionUseCase.execute({
        name: body.name,
        slug: body.slug,
        ownerId: userId,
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
      const userId = this.extractUserId(req);
      const collections = await this.getUserCollectionsUseCase.execute(userId);
      return NextResponse.json(collections);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updateCollection(
    req: NextRequest,
    params: { id: string }
  ): Promise<NextResponse> {
    try {
      const userId = this.extractUserId(req);
      const body = await req.json();

      const collection = await this.updateCollectionUseCase.execute(
        params.id,
        {
          name: body.name,
          imageUrl: body.imageUrl,
        },
        userId
      );

      return NextResponse.json(collection);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async generateSwagger(
    req: NextRequest,
    params: { id: string }
  ): Promise<NextResponse> {
    try {
      const swagger = await this.generateSwaggerUseCase.execute(params.id);
      return NextResponse.json(swagger);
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
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
