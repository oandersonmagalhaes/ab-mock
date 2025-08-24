import { PrismaCollectionRepository } from '@/adapters/repositories/PrismaCollectionRepository';
import { PrismaMockRouteRepository } from '@/adapters/repositories/PrismaMockRouteRepository';
import { PrismaMockRuleRepository } from '@/adapters/repositories/PrismaMockRuleRepository';
import { PrismaUserRepository } from '@/adapters/repositories/PrismaUserRepository';
import { CollectionController } from '@/adapters/web/controllers/CollectionController';
import { MockController } from '@/adapters/web/controllers/MockController';
import { MockMatcher } from '@/domain/services/MockMatcher';
import { PathMatcher } from '@/domain/services/PathMatcher';
import { RuleEvaluator } from '@/domain/services/RuleEvaluator';
import { TemplateRenderer } from '@/domain/services/TemplateRenderer';
import { CollectionRepository } from '@/ports/repositories/CollectionRepository';
import { MockRouteRepository } from '@/ports/repositories/MockRouteRepository';
import { MockRuleRepository } from '@/ports/repositories/MockRuleRepository';
import { UserRepository } from '@/ports/repositories/UserRepository';
import { CreateCollectionUseCase } from '@/use-cases/collection/CreateCollectionUseCase';
import { GetUserCollectionsUseCase } from '@/use-cases/collection/GetUserCollectionsUseCase';
import { UpdateCollectionUseCase } from '@/use-cases/collection/UpdateCollectionUseCase';
import { CreateMockRouteUseCase } from '@/use-cases/mock/CreateMockRouteUseCase';
import { ProcessMockRequestUseCase } from '@/use-cases/mock/ProcessMockRequestUseCase';
import { UpdateMockRouteUseCase } from '@/use-cases/mock/UpdateMockRouteUseCase';
import { CreateMockRuleUseCase } from '@/use-cases/rule/CreateMockRuleUseCase';
import { GenerateSwaggerUseCase } from '@/use-cases/swagger/GenerateSwaggerUseCase';
import { PrismaClient } from '@prisma/client';

export class DIContainer {
  private static instance: DIContainer;
  private prisma: PrismaClient | undefined;

  private userRepository: UserRepository | undefined;
  private collectionRepository: CollectionRepository | undefined;
  private mockRouteRepository: MockRouteRepository | undefined;
  private mockRuleRepository: MockRuleRepository | undefined;

  private pathMatcher: PathMatcher | undefined;
  private templateRenderer: TemplateRenderer | undefined;
  private ruleEvaluator: RuleEvaluator | undefined;
  private mockMatcher: MockMatcher | undefined;

  private createCollectionUseCase: CreateCollectionUseCase | undefined;
  private getUserCollectionsUseCase: GetUserCollectionsUseCase | undefined;
  private updateCollectionUseCase: UpdateCollectionUseCase | undefined;
  private createMockRouteUseCase: CreateMockRouteUseCase | undefined;
  private updateMockRouteUseCase: UpdateMockRouteUseCase | undefined;
  private processMockRequestUseCase: ProcessMockRequestUseCase | undefined;
  private createMockRuleUseCase: CreateMockRuleUseCase | undefined;
  private generateSwaggerUseCase: GenerateSwaggerUseCase | undefined;

  private collectionController: CollectionController | undefined;
  private mockController: MockController | undefined;

  private constructor() {
    this.initializeDependencies();
  }

  public static getInstance(): DIContainer {
    if (!DIContainer.instance) {
      DIContainer.instance = new DIContainer();
    }
    return DIContainer.instance;
  }

  private initializeDependencies() {
    this.prisma = new PrismaClient();

    this.userRepository = new PrismaUserRepository(this.prisma);
    this.collectionRepository = new PrismaCollectionRepository(this.prisma);
    this.mockRouteRepository = new PrismaMockRouteRepository(this.prisma);
    this.mockRuleRepository = new PrismaMockRuleRepository(this.prisma);

    this.pathMatcher = new PathMatcher();
    this.templateRenderer = new TemplateRenderer();
    this.ruleEvaluator = new RuleEvaluator();
    this.mockMatcher = new MockMatcher(this.pathMatcher, this.ruleEvaluator);

    this.createCollectionUseCase = new CreateCollectionUseCase(
      this.collectionRepository
    );
    this.getUserCollectionsUseCase = new GetUserCollectionsUseCase(
      this.collectionRepository
    );
    this.updateCollectionUseCase = new UpdateCollectionUseCase(
      this.collectionRepository
    );

    this.createMockRouteUseCase = new CreateMockRouteUseCase(
      this.mockRouteRepository,
      this.collectionRepository
    );
    this.updateMockRouteUseCase = new UpdateMockRouteUseCase(
      this.mockRouteRepository,
      this.collectionRepository
    );
    this.processMockRequestUseCase = new ProcessMockRequestUseCase(
      this.mockRouteRepository,
      this.mockRuleRepository,
      this.mockMatcher,
      this.templateRenderer
    );

    this.createMockRuleUseCase = new CreateMockRuleUseCase(
      this.mockRuleRepository,
      this.mockRouteRepository,
      this.collectionRepository
    );

    this.generateSwaggerUseCase = new GenerateSwaggerUseCase(
      this.collectionRepository,
      this.mockRouteRepository,
      this.mockRuleRepository
    );

    this.collectionController = new CollectionController(
      this.createCollectionUseCase,
      this.getUserCollectionsUseCase,
      this.updateCollectionUseCase,
      this.generateSwaggerUseCase
    );

    this.mockController = new MockController(
      this.createMockRouteUseCase,
      this.updateMockRouteUseCase,
      this.processMockRequestUseCase,
      this.createMockRuleUseCase
    );
  }

  public getCollectionController(): CollectionController {
    return this.collectionController as CollectionController;
  }

  public getMockController(): MockController {
    return this.mockController as MockController;
  }

  public getPrisma(): PrismaClient {
    return this.prisma as PrismaClient;
  }
}
