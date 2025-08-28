import { DIContainer } from '@/infrastructure/DIContainer';

const container = DIContainer.getInstance();
const nextAuthAdapter = container.getNextAuthAdapter();

export const { handlers, signIn, signOut, auth } = {
  handlers: nextAuthAdapter.getHandlers(),
  signIn: nextAuthAdapter.getSignIn(),
  signOut: nextAuthAdapter.getSignOut(),
  auth: nextAuthAdapter.getAuth(),
};
