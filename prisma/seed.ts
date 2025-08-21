import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const firstUser = await prisma.user.findFirst({
    orderBy: { createdAt: 'asc' },
  });
  if (firstUser) {
    await prisma.user.update({
      where: { id: firstUser.id },
      data: { group: 'admin' },
    });
  } else {
    console.log('No users found to make admin');
  }
  const hasCollections = (await prisma.collection.count()) > 0;
  if (!hasCollections) {
    await prisma.collection.create({
      data: { name: 'Default', slug: 'default', ownerId: firstUser?.id },
    });
  }
  const collectionsWithoutOwner = await prisma.collection.findMany({
    where: { ownerId: null },
  });

  if (collectionsWithoutOwner.length > 0) {
    await prisma.collection.updateMany({
      where: { ownerId: null },
      data: { ownerId: firstUser?.id },
    });
  }
  console.log('Seed complete');
}

main().finally(() => prisma.$disconnect());
