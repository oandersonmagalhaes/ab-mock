import { Collection } from '@/domain/entities/Collection';
import { User } from '@/domain/entities/User';
import { CollectionRepository } from '@/ports/repositories/CollectionRepository';
import { PrismaClient } from '@prisma/client';

export class PrismaCollectionRepository implements CollectionRepository {
  constructor(private prisma: PrismaClient) {}

  async findById(id: string): Promise<Collection | null> {
    const collection = await this.prisma.collection.findUnique({
      where: { id },
    });
    return collection ? this.mapToDomain(collection) : null;
  }

  async findByOwner(ownerId: string): Promise<Collection[]> {
    const collections = await this.prisma.collection.findMany({
      where: { ownerId },
    });
    return collections.map(this.mapToDomain);
  }

  async findBySlug(slug: string): Promise<Collection | null> {
    const collection = await this.prisma.collection.findFirst({
      where: { slug },
    });
    return collection ? this.mapToDomain(collection) : null;
  }

  async create(collection: Collection): Promise<Collection> {
    const created = await this.prisma.collection.create({
      data: {
        id: collection.id,
        name: collection.name,
        slug: collection.slug,
        ownerId: collection.ownerId,
        imageUrl: collection.imageUrl,
        isPrivate: collection.isPrivate,
      },
    });
    return this.mapToDomain(created);
  }

  async update(collection: Collection): Promise<Collection> {
    const updated = await this.prisma.collection.update({
      where: { id: collection.id },
      data: {
        name: collection.name,
        imageUrl: collection.imageUrl,
        updatedAt: collection.updatedAt,
      },
    });
    return this.mapToDomain(updated);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.collection.delete({ where: { id } });
  }

  async findParticipants(collectionId: string): Promise<User[]> {
    const collection = await this.prisma.collection.findUnique({
      where: { id: collectionId },
      include: { participants: true },
    });
    return (
      collection?.participants.map(user => User.create(user as User)) || []
    );
  }

  async addParticipant(collectionId: string, userId: string): Promise<void> {
    await this.prisma.collection.update({
      where: { id: collectionId },
      data: {
        participants: {
          connect: { id: userId },
        },
      },
    });
  }

  async removeParticipant(collectionId: string, userId: string): Promise<void> {
    await this.prisma.collection.update({
      where: { id: collectionId },
      data: {
        participants: {
          disconnect: { id: userId },
        },
      },
    });
  }

  private mapToDomain(prismaCollection: any): Collection {
    return Collection.create({
      id: prismaCollection.id,
      name: prismaCollection.name,
      slug: prismaCollection.slug,
      ownerId: prismaCollection.ownerId,
      imageUrl: prismaCollection.imageUrl,
      isPrivate: prismaCollection.isPrivate,
    });
  }
}
