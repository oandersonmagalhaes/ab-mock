import { Collection } from '@/domain/entities/Collection';
import { MockRoute } from '@/domain/entities/MockRoute';
import { MockRule } from '@/domain/entities/MockRule';
import { CollectionRepository } from '@/ports/repositories/CollectionRepository';
import { MockRouteRepository } from '@/ports/repositories/MockRouteRepository';
import { MockRuleRepository } from '@/ports/repositories/MockRuleRepository';

export class CreateCollectionUseCase {
  constructor(
    private collectionRepository: CollectionRepository,
    private mockRouteRepository: MockRouteRepository,
    private mockRuleRepository: MockRuleRepository
  ) {}

  async execute(data: {
    name: string;
    slug: string;
    ownerId: string;
    imageUrl?: string;
    isPrivate?: boolean;
  }): Promise<Collection> {
    const existingCollection = await this.collectionRepository.findBySlug(
      data.slug
    );
    if (existingCollection) {
      throw new Error('Collection with this slug already exists');
    }

    const collection = Collection.create({
      id: this.generateId(),
      name: data.name,
      slug: data.slug,
      ownerId: data.ownerId,
      imageUrl: data.imageUrl,
      isPrivate: data.isPrivate,
    });

    // Create the collection first
    const createdCollection =
      await this.collectionRepository.create(collection);

    // Create a default mock route for the collection
    const mockRoute = MockRoute.create({
      id: this.generateRouteId(),
      collectionId: createdCollection.id,
      method: 'GET',
      path: '/hello',
      status: 200,
      delayMs: 0,
      headersJson: '{"content-type":"application/json"}',
      bodyTemplate: '{"message":"Hello World","timestamp":"{{now}}"}',
      enabled: true,
    });

    const createdRoute = await this.mockRouteRepository.create(mockRoute);

    // Create a default rule for the mock route
    const mockRule = MockRule.create({
      id: this.generateRuleId(),
      routeId: createdRoute.id,
      name: 'Default Rule',
      order: 0,
      enabled: true,
      whenJson: '{}',
      status: 200,
      delayMs: 0,
      headersJson: '{"content-type":"application/json"}',
      bodyTemplate: '{"message":"Hello World","timestamp":"{{now}}"}',
      proxyEnabled: false,
    });

    await this.mockRuleRepository.create(mockRule);

    return createdCollection;
  }

  private generateId(): string {
    return crypto.randomUUID();
  }

  private generateRouteId(): string {
    return crypto.randomUUID();
  }

  private generateRuleId(): string {
    return crypto.randomUUID();
  }
}
