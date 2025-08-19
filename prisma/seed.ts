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
  console.log('Seed complete');
}

main().finally(() => prisma.$disconnect());
