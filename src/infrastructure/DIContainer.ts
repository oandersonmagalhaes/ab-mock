import { NextAuthAdapter } from '@/adapters/external/NextAuthAdapter';
import { HttpProxyService } from '@/adapters/external/HttpProxyService';
import { PrismaAccountRepository } from '@/adapters/repositories/PrismaAccountRepository';
import { PrismaCollectionRepository } from '@/adapters/repositories/PrismaCollectionRepository';
import { PrismaMockRouteRepository } from '@/adapters/repositories/PrismaMockRouteRepository';
import { PrismaMockRuleRepository } from '@/adapters/repositories/PrismaMockRuleRepository';
import { PrismaSessionRepository } from '@/adapters/repositories/PrismaSessionRepository';
import { PrismaUserRepository } from '@/adapters/repositories/PrismaUserRepository';
import { AuthController } from '@/adapters/web/controllers/AuthController';
import { CollectionController } from '@/adapters/web/controllers/CollectionController';
import { MockController } from '@/adapters/web/controllers/MockController';
import { RuleController } from '@/adapters/web/controllers/RuleController';
import { AuthorizationHelper } from '@/adapters/web/helpers/AuthorizationHelper';
import { AuthMiddleware } from '@/adapters/web/middleware/AuthMiddleware';
import { AuthenticationService } from '@/domain/services/AuthenticationService';
import { MockMatcher } from '@/domain/services/MockMatcher';
import { PathMatcher } from '@/domain/services/PathMatcher';
import { ProxyService } from '@/domain/services/ProxyService';
import { ProviderConfigurationService } from '@/domain/services/ProviderConfigurationService';
import { RuleEvaluator } from '@/domain/services/RuleEvaluator';
import { TemplateRenderer } from '@/domain/services/TemplateRenderer';
import { AccountRepository } from '@/ports/repositories/AccountRepository';
import { CollectionRepository } from '@/ports/repositories/CollectionRepository';
import { MockRouteRepository } from '@/ports/repositories/MockRouteRepository';
import { MockRuleRepository } from '@/ports/repositories/MockRuleRepository';
import { SessionRepository } from '@/ports/repositories/SessionRepository';
import { UserRepository } from '@/ports/repositories/UserRepository';
import { AuthorizeUserUseCase } from '@/use-cases/auth/AuthorizeUserUseCase';
import { GetAvailableProvidersUseCase } from '@/use-cases/auth/GetAvailableProvidersUseCase';
import { GetSessionUseCase } from '@/use-cases/auth/GetSessionUseCase';
import { SignInWithProviderUseCase } from '@/use-cases/auth/SignInWithProviderUseCase';
import { SignOutUseCase } from '@/use-cases/auth/SignOutUseCase';
import { CreateCollectionUseCase } from '@/use-cases/collection/CreateCollectionUseCase';
import { GetCollectionByIdUseCase } from '@/use-cases/collection/GetCollectionByIdUseCase';
import { GetUserCollectionsUseCase } from '@/use-cases/collection/GetUserCollectionsUseCase';
import { UpdateCollectionUseCase } from '@/use-cases/collection/UpdateCollectionUseCase';
import { CreateMockRouteUseCase } from '@/use-cases/mock/CreateMockRouteUseCase';
import { DeleteMockRouteUseCase } from '@/use-cases/mock/DeleteMockRouteUseCase';
import { GetMockRouteByIdUseCase } from '@/use-cases/mock/GetMockRouteByIdUseCase';
import { GetMockRoutesUseCase } from '@/use-cases/mock/GetMockRoutesUseCase';
import { ProcessMockRequestUseCase } from '@/use-cases/mock/ProcessMockRequestUseCase';
import { UpdateMockRouteUseCase } from '@/use-cases/mock/UpdateMockRouteUseCase';
import { CreateMockRuleUseCase } from '@/use-cases/rule/CreateMockRuleUseCase';
import { DeleteMockRuleUseCase } from '@/use-cases/rule/DeleteMockRuleUseCase';
import { GetMockRulesUseCase } from '@/use-cases/rule/GetMockRulesUseCase';
import { GetNextRuleOrderUseCase } from '@/use-cases/rule/GetNextRuleOrderUseCase';
import { GetRuleByIdUseCase } from '@/use-cases/rule/GetRuleByIdUseCase';
import { UpdateMockRuleUseCase } from '@/use-cases/rule/UpdateMockRuleUseCase';
import { GenerateSwaggerUseCase } from '@/use-cases/swagger/GenerateSwaggerUseCase';
import { PrismaClient } from '@prisma/client';

export class DIContainer {
  private static instance: DIContainer;
  private prisma: PrismaClient | undefined;

  private userRepository: UserRepository | undefined;
  private collectionRepository: CollectionRepository | undefined;
  private mockRouteRepository: MockRouteRepository | undefined;
  private mockRuleRepository: MockRuleRepository | undefined;
  private accountRepository: AccountRepository | undefined;
  private sessionRepository: SessionRepository | undefined;

  private pathMatcher: PathMatcher | undefined;
  private templateRenderer: TemplateRenderer | undefined;
  private ruleEvaluator: RuleEvaluator | undefined;
  private mockMatcher: MockMatcher | undefined;
  private proxyService: ProxyService | undefined;
  private authenticationService: AuthenticationService | undefined;
  private providerConfigurationService:
    | ProviderConfigurationService
    | undefined;

  private getCollectionByIdUseCase: GetCollectionByIdUseCase | undefined;
  private createCollectionUseCase: CreateCollectionUseCase | undefined;
  private getUserCollectionsUseCase: GetUserCollectionsUseCase | undefined;
  private updateCollectionUseCase: UpdateCollectionUseCase | undefined;
  private createMockRouteUseCase: CreateMockRouteUseCase | undefined;
  private deleteMockRouteUseCase: DeleteMockRouteUseCase | undefined;
  private getMockRouteByIdUseCase: GetMockRouteByIdUseCase | undefined;
  private getMockRoutesUseCase: GetMockRoutesUseCase | undefined;
  private updateMockRouteUseCase: UpdateMockRouteUseCase | undefined;
  private processMockRequestUseCase: ProcessMockRequestUseCase | undefined;
  private createMockRuleUseCase: CreateMockRuleUseCase | undefined;
  private generateSwaggerUseCase: GenerateSwaggerUseCase | undefined;

  private getMockRulesUseCase: GetMockRulesUseCase | undefined;
  private getRuleByIdUseCase: GetRuleByIdUseCase | undefined;
  private updateMockRuleUseCase: UpdateMockRuleUseCase | undefined;
  private deleteMockRuleUseCase: DeleteMockRuleUseCase | undefined;
  private getNextRuleOrderUseCase: GetNextRuleOrderUseCase | undefined;

  private signInWithProviderUseCase: SignInWithProviderUseCase | undefined;
  private getSessionUseCase: GetSessionUseCase | undefined;
  private signOutUseCase: SignOutUseCase | undefined;
  private getAvailableProvidersUseCase:
    | GetAvailableProvidersUseCase
    | undefined;
  private authorizeUserUseCase: AuthorizeUserUseCase | undefined;

  private collectionController: CollectionController | undefined;
  private mockController: MockController | undefined;
  private ruleController: RuleController | undefined;

  private nextAuthAdapter: NextAuthAdapter | undefined;
  private authController: AuthController | undefined;
  private authMiddleware: AuthMiddleware | undefined;

  private authorizationHelper: AuthorizationHelper | undefined;

  private constructor() {
    this.assertRequiredEnv();
    this.initializeDependencies();
  }

  private assertRequiredEnv() {
    if (process.env.NODE_ENV === 'test') return;

    const required = ['NEXTAUTH_SECRET', 'DATABASE_URL'];
    const missing = required.filter(key => !process.env[key]);
    if (missing.length > 0) {
      const message = `Missing required environment variables: ${missing.join(', ')}`;
      if (process.env.NODE_ENV === 'production') {
        throw new Error(message);
      }
      // eslint-disable-next-line no-console
      console.warn(`[config] ${message}`);
    }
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
    this.accountRepository = new PrismaAccountRepository(this.prisma);
    this.sessionRepository = new PrismaSessionRepository(this.prisma);

    this.pathMatcher = new PathMatcher();
    this.templateRenderer = new TemplateRenderer();
    this.ruleEvaluator = new RuleEvaluator();
    this.mockMatcher = new MockMatcher(this.pathMatcher, this.ruleEvaluator);
    this.proxyService = new HttpProxyService();
    this.providerConfigurationService = new ProviderConfigurationService();
    this.authenticationService = new AuthenticationService(
      this.userRepository,
      this.accountRepository,
      this.sessionRepository
    );

    this.createCollectionUseCase = new CreateCollectionUseCase(
      this.collectionRepository,
      this.mockRouteRepository,
      this.mockRuleRepository
    );
    this.getUserCollectionsUseCase = new GetUserCollectionsUseCase(
      this.collectionRepository
    );
    this.updateCollectionUseCase = new UpdateCollectionUseCase(
      this.collectionRepository
    );
    this.getCollectionByIdUseCase = new GetCollectionByIdUseCase(
      this.collectionRepository
    );

    this.createMockRouteUseCase = new CreateMockRouteUseCase(
      this.mockRouteRepository,
      this.collectionRepository,
      this.mockRuleRepository
    );
    this.deleteMockRouteUseCase = new DeleteMockRouteUseCase(
      this.mockRouteRepository,
      this.collectionRepository
    );
    this.getMockRouteByIdUseCase = new GetMockRouteByIdUseCase(
      this.mockRouteRepository,
      this.collectionRepository
    );
    this.getMockRoutesUseCase = new GetMockRoutesUseCase(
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
      this.templateRenderer,
      this.proxyService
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

    this.getMockRulesUseCase = new GetMockRulesUseCase(
      this.mockRuleRepository,
      this.mockRouteRepository,
      this.collectionRepository
    );
    this.getRuleByIdUseCase = new GetRuleByIdUseCase(
      this.mockRuleRepository,
      this.mockRouteRepository,
      this.collectionRepository
    );
    this.updateMockRuleUseCase = new UpdateMockRuleUseCase(
      this.mockRuleRepository,
      this.mockRouteRepository,
      this.collectionRepository
    );
    this.deleteMockRuleUseCase = new DeleteMockRuleUseCase(
      this.mockRuleRepository,
      this.mockRouteRepository,
      this.collectionRepository
    );
    this.getNextRuleOrderUseCase = new GetNextRuleOrderUseCase(
      this.mockRuleRepository
    );

    this.signInWithProviderUseCase = new SignInWithProviderUseCase(
      this.authenticationService,
      this.providerConfigurationService
    );

    this.getSessionUseCase = new GetSessionUseCase(
      this.sessionRepository,
      this.userRepository
    );

    this.signOutUseCase = new SignOutUseCase(this.sessionRepository);

    this.getAvailableProvidersUseCase = new GetAvailableProvidersUseCase(
      this.providerConfigurationService
    );

    this.authorizeUserUseCase = new AuthorizeUserUseCase(
      this.sessionRepository,
      this.userRepository,
      this.collectionRepository
    );

    this.nextAuthAdapter = new NextAuthAdapter(
      this.prisma,
      this.providerConfigurationService,
      this.authenticationService
    );

    this.authController = new AuthController(
      this.signInWithProviderUseCase,
      this.getSessionUseCase,
      this.signOutUseCase,
      this.getAvailableProvidersUseCase,
      this.authorizeUserUseCase
    );

    this.authMiddleware = new AuthMiddleware(
      this.authorizeUserUseCase,
      this.nextAuthAdapter
    );

    this.authorizationHelper = new AuthorizationHelper(
      this.authController as AuthController
    );

    this.mockController = new MockController(
      this.createMockRouteUseCase,
      this.deleteMockRouteUseCase,
      this.getMockRouteByIdUseCase,
      this.getMockRoutesUseCase,
      this.updateMockRouteUseCase,
      this.processMockRequestUseCase,
      this.createMockRuleUseCase,
      this.authorizationHelper
    );

    this.ruleController = new RuleController(
      this.getMockRulesUseCase,
      this.getRuleByIdUseCase,
      this.createMockRuleUseCase,
      this.updateMockRuleUseCase,
      this.deleteMockRuleUseCase,
      this.getNextRuleOrderUseCase,
      this.authorizationHelper
    );

    this.collectionController = new CollectionController(
      this.getCollectionByIdUseCase,
      this.createCollectionUseCase,
      this.getUserCollectionsUseCase,
      this.updateCollectionUseCase,
      this.generateSwaggerUseCase,
      this.authorizationHelper
    );
  }

  public getCollectionController(): CollectionController {
    return this.collectionController as CollectionController;
  }

  public getMockController(): MockController {
    return this.mockController as MockController;
  }

  public getRuleController(): RuleController {
    return this.ruleController as RuleController;
  }

  public getAuthController(): AuthController {
    return this.authController as AuthController;
  }

  public getAuthMiddleware(): AuthMiddleware {
    return this.authMiddleware as AuthMiddleware;
  }

  public getNextAuthAdapter(): NextAuthAdapter {
    return this.nextAuthAdapter as NextAuthAdapter;
  }

  public getPrisma(): PrismaClient {
    return this.prisma as PrismaClient;
  }
}
