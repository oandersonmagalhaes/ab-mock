export type Mock = {
  id: string;
  method: string;
  path: string;
  status: number;
  delayMs: number;
  headersJson: string;
  bodyTemplate: string;
  enabled: boolean;
  version: number;
};

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';

export const HTTP_METHODS: Record<HttpMethod, string> = {
  GET: 'bg-blue-600',
  POST: 'bg-green-600',
  PUT: 'bg-orange-600',
  DELETE: 'bg-red-600',
  PATCH: 'bg-purple-600',
} as const;
