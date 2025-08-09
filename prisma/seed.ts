import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  let ws = await prisma.workspace.findFirst();
  if (!ws) {
    ws = await prisma.workspace.create({ data: { name: 'Default' } });
  }
  const envNames = ['dev', 'staging', 'prod'];
  for (const name of envNames) {
    const exists = await prisma.environment.findFirst({ where: { name, workspaceId: ws.id } });
    if (!exists) {
      await prisma.environment.create({ data: { name, workspaceId: ws.id } });
    }
  }
  console.log('Seed complete');
}

main().finally(() => prisma.$disconnect());
