import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const ws =
    (await prisma.workspace.findFirst()) ??
    (await prisma.workspace.create({ data: { name: 'Default' } }));
  const envNames = ['dev', 'staging', 'prod'];
  for (const name of envNames) {
    const exists = await prisma.environment.findFirst({
      where: { name, workspaceId: ws.id },
    });
    if (!exists) {
      await prisma.environment.create({ data: { name, workspaceId: ws.id } });
    }
  }

  await prisma.collection.upsert({
    where: { slug: 'default' },
    update: {},
    create: { name: 'Default', slug: 'default', workspaceId: ws.id },
  });
  console.log('Seed complete');
}

main().finally(() => prisma.$disconnect());
