export interface RuleEditorProps {
  rule: RuleData;
  routeMethod: string;
  routePath: string;
  collectionId: string;
  selected: boolean;
  index: number;
  onSelect: () => void;
  onChange: (rule: RuleData) => void;
  onDelete: () => void;
}

export interface RuleData {
  id?: string;
  name?: string;
  enabled?: boolean;
  whenJson?: string;
  status?: number;
  delayMs?: number;
  headersJson?: string;
  bodyTemplate?: string;
  proxyURL?: string;
  proxyEnabled?: boolean;
  showHeaders?: boolean;
  showBody?: boolean;
}

export interface WhenConditions {
  params?: Record<string, any>;
  headers?: Record<string, any>;
  query?: Record<string, any>;
  body?: Record<string, any>;
}

export interface OperatorMap {
  [key: string]: string;
}

export const CONDITION_OPERATORS: OperatorMap = {
  $eq: 'is equal to',
  $ne: 'is not equal to',
  $gt: 'is greater than',
  $lt: 'is less than',
  $gte: 'is greater than or equal to',
  $lte: 'is less than or equal to',
  $in: 'is in',
  $nin: 'is not in',
  $exists: 'exists',
  $regex: 'matches pattern',
} as const;
