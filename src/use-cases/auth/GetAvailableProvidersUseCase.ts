import { ProviderConfigurationService } from '@/domain/services/ProviderConfigurationService';

export class GetAvailableProvidersUseCase {
  constructor(
    private providerConfigurationService: ProviderConfigurationService
  ) {}

  execute(): { [key: string]: boolean } {
    const providers = this.providerConfigurationService.getAvailableProviders();

    return providers.reduce(
      (acc, provider) => {
        acc[provider.id] = provider.enabled;
        return acc;
      },
      {} as { [key: string]: boolean }
    );
  }
}
