import { Collection } from '@/domain/entities/Collection';
import { User } from '@/domain/entities/User';

export interface CollectionRepository {
  findById(id: string): Promise<Collection | null>;
  findByOwner(ownerId: string): Promise<Collection[]>;
  findBySlug(slug: string): Promise<Collection | null>;
  create(collection: Collection): Promise<Collection>;
  update(collection: Collection): Promise<Collection>;
  delete(id: string): Promise<void>;
  findParticipants(collectionId: string): Promise<User[]>;
  addParticipant(collectionId: string, userId: string): Promise<void>;
  removeParticipant(collectionId: string, userId: string): Promise<void>;
}
