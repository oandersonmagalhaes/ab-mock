import { DIContainer } from '@/infrastructure/DIContainer';
import { NextRequest } from 'next/server';

const container = DIContainer.getInstance();
const ruleController = container.getRuleController();

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return ruleController.getMockRules(req, context);
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return ruleController.createMockRule(req, context);
}
