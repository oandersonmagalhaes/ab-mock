import { DIContainer } from '@/infrastructure/DIContainer';
import { NextRequest } from 'next/server';

const container = DIContainer.getInstance();
const ruleController = container.getRuleController();

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ ruleId: string }> }
) {
  return ruleController.getRuleById(req, context);
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ ruleId: string }> }
) {
  return ruleController.updateRule(req, context);
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ ruleId: string }> }
) {
  return ruleController.deleteRule(req, context);
}
