import { MockRoute } from '@/domain/entities/MockRoute';
import { MockRouteRepository } from '@/ports/repositories/MockRouteRepository';
import { PrismaClient } from '@prisma/client';

export class PrismaMockRouteRepository implements MockRouteRepository {
  constructor(private prisma: PrismaClient) {}

  async findById(id: string): Promise<MockRoute | null> {
    const route = await this.prisma.mockRoute.findUnique({ where: { id } });
    return route ? this.mapToDomain(route) : null;
  }

  async findByCollection(collectionId: string): Promise<MockRoute[]> {
    const routes = await this.prisma.mockRoute.findMany({
      where: { collectionId },
      orderBy: { createdAt: 'desc' },
    });
    return routes.map(this.mapToDomain);
  }

  async create(route: MockRoute): Promise<MockRoute> {
    const created = await this.prisma.mockRoute.create({
      data: {
        id: route.id,
        collectionId: route.collectionId,
        method: route.method,
        path: route.path,
        status: route.status,
        delayMs: route.delayMs,
        headersJson: route.headersJson,
        bodyTemplate: route.bodyTemplate,
        enabled: route.enabled,
        version: route.version,
      },
    });
    return this.mapToDomain(created);
  }

  async update(route: MockRoute): Promise<MockRoute> {
    const updated = await this.prisma.mockRoute.update({
      where: { id: route.id },
      data: {
        status: route.status,
        delayMs: route.delayMs,
        headersJson: route.headersJson,
        bodyTemplate: route.bodyTemplate,
        enabled: route.enabled,
        version: route.version,
        updatedAt: route.updatedAt,
        method: route.method,
        path: route.path,
      },
    });
    return this.mapToDomain(updated);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.mockRoute.delete({ where: { id } });
  }

  async findEnabled(): Promise<MockRoute[]> {
    const routes = await this.prisma.mockRoute.findMany({
      where: { enabled: true },
    });
    return routes.map(this.mapToDomain);
  }

  private mapToDomain(prismaRoute: any): MockRoute {
    return MockRoute.create({
      id: prismaRoute.id,
      collectionId: prismaRoute.collectionId,
      method: prismaRoute.method,
      path: prismaRoute.path,
      status: prismaRoute.status,
      delayMs: prismaRoute.delayMs,
      headersJson: prismaRoute.headersJson,
      bodyTemplate: prismaRoute.bodyTemplate,
      enabled: prismaRoute.enabled,
    });
  }
}
