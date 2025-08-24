import { DIContainer } from '@/infrastructure/DIContainer';
import { NextRequest } from 'next/server';

const container = DIContainer.getInstance();
const ruleController = container.getRuleController();

export async function GET(
  req: NextRequest,
  { params }: { params: { ruleId: string } }
) {
  return ruleController.getRuleById(req, params);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { ruleId: string } }
) {
  return ruleController.updateRule(req, params);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { ruleId: string } }
) {
  return ruleController.deleteRule(req, params);
}
