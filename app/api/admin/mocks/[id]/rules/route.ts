import { DIContainer } from '@/infrastructure/DIContainer';
import { NextRequest } from 'next/server';

const container = DIContainer.getInstance();
const ruleController = container.getRuleController();

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  return ruleController.getMockRules(req, params);
}

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  return ruleController.createMockRule(req, params);
}
