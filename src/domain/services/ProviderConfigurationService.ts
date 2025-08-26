import { AuthProvider } from '../entities/AuthProvider';

export class ProviderConfigurationService {
  getAvailableProviders(): AuthProvider[] {
    const providers: AuthProvider[] = [];

    // GitHub Provider
    if (process.env.GITHUB_ID && process.env.GITHUB_SECRET) {
      providers.push(
        AuthProvider.create({
          id: 'github',
          name: 'GitHub',
          type: 'oauth',
          enabled: true,
          config: {
            clientId: process.env.GITHUB_ID,
            clientSecret: process.env.GITHUB_SECRET,
          },
        })
      );
    }

    // Okta Provider
    if (
      process.env.OKTA_CLIENT_ID &&
      process.env.OKTA_CLIENT_SECRET &&
      process.env.OKTA_ISSUER
    ) {
      providers.push(
        AuthProvider.create({
          id: 'okta',
          name: 'Okta',
          type: 'oauth',
          enabled: true,
          config: {
            clientId: process.env.OKTA_CLIENT_ID,
            clientSecret: process.env.OKTA_CLIENT_SECRET,
            issuer: process.env.OKTA_ISSUER,
          },
        })
      );
    }

    return providers;
  }

  isProviderEnabled(providerId: string): boolean {
    const providers = this.getAvailableProviders();
    return providers.some(p => p.id === providerId && p.enabled);
  }
}
