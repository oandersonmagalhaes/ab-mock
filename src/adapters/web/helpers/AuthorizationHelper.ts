import { User } from '@/domain/entities/User';
import { NextRequest } from 'next/server';
import { AuthController } from '../controllers/AuthController';

export class AuthorizationHelper {
  constructor(private authController: AuthController) {}

  async requireAuth(
    req: NextRequest,
    resource: string,
    action: string
  ): Promise<User> {
    const user = await this.authController.authorizeRequest(
      req,
      resource,
      action
    );

    if (!user) {
      throw new Error('Unauthorized');
    }

    return user;
  }

  async getOptionalUser(req: NextRequest): Promise<User | null> {
    return this.authController.authorizeRequest(req, 'any', 'read');
  }
}
