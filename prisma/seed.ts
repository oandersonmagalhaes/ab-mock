import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const ws =
    (await prisma.workspace.findFirst()) ??
    (await prisma.workspace.create({ data: { name: 'Default' } }));

  await prisma.collection.upsert({
    where: { slug: 'default' },
    update: {},
    create: { name: 'Default', slug: 'default', workspaceId: ws.id },
  });

  const firstUser = await prisma.user.findFirst({
    orderBy: { createdAt: 'asc' },
  });
  if (firstUser) {
    await prisma.user.update({
      where: { id: firstUser.id },
      data: { group: 'admin' },
    });
    console.log(
      `User ${firstUser.email || firstUser.name || firstUser.id} has been made admin`
    );
  } else {
    console.log('No users found to make admin');
  }

  console.log('Seed complete');
}

main().finally(() => prisma.$disconnect());
