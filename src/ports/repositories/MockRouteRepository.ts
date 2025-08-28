import { MockRoute } from '@/domain/entities/MockRoute';

export interface MockRouteRepository {
  findById(id: string): Promise<MockRoute | null>;
  findByCollection(collectionId: string): Promise<MockRoute[]>;
  create(route: MockRoute): Promise<MockRoute>;
  update(route: MockRoute): Promise<MockRoute>;
  delete(id: string): Promise<void>;
  findEnabled(): Promise<MockRoute[]>;
}
