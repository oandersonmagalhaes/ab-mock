import { AuthenticationService } from '@/domain/services/AuthenticationService';
import { ProviderConfigurationService } from '@/domain/services/ProviderConfigurationService';
import { SessionInfo } from '@/domain/value-objects/SessionInfo';
import { UserCredentials } from '@/domain/value-objects/UserCredentials';

export class SignInWithProviderUseCase {
  constructor(
    private authenticationService: AuthenticationService,
    private providerConfigurationService: ProviderConfigurationService
  ) {}

  async execute(provider: string, credentials: any): Promise<SessionInfo> {
    // Verify provider is enabled
    if (!this.providerConfigurationService.isProviderEnabled(provider)) {
      throw new Error('Authentication provider not available');
    }

    // Extract user credentials from provider response
    const userCredentials = this.extractCredentials(provider, credentials);

    // Authenticate user
    return this.authenticationService.authenticateWithProvider(userCredentials);
  }

  private extractCredentials(
    provider: string,
    credentials: any
  ): UserCredentials {
    switch (provider) {
      case 'github':
        return UserCredentials.create({
          email: credentials.email,
          provider: 'github',
          providerAccountId: credentials.id.toString(),
          profile: credentials,
        });

      case 'okta':
        return UserCredentials.create({
          email: credentials.email,
          provider: 'okta',
          providerAccountId: credentials.sub,
          profile: credentials,
        });

      default:
        throw new Error(`Unsupported authentication provider: ${provider}`);
    }
  }
}
