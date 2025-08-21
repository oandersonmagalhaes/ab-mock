import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

interface SwaggerParameter {
  name: string;
  in: 'query' | 'path' | 'header' | 'body';
  required?: boolean;
  type?: string;
  description?: string;
}

interface SwaggerResponse {
  description: string;
  content?: {
    [mediaType: string]: {
      schema?: any;
      example?: any;
      examples?: any;
    };
  };
}

interface SwaggerPath {
  [method: string]: {
    summary: string;
    description: string;
    parameters?: SwaggerParameter[];
    responses: {
      [statusCode: string]: SwaggerResponse;
    };
    tags?: string[];
  };
}

function parseJsonSafely(jsonString: string, fallback: any = {}) {
  try {
    return JSON.parse(jsonString);
  } catch {
    return fallback;
  }
}

function extractPathParameters(path: string): SwaggerParameter[] {
  const paramMatches = path.match(/:([^/]+)/g) || [];
  return paramMatches.map(param => ({
    name: param.slice(1), // Remove the ':'
    in: 'path' as const,
    required: true,
    type: 'string',
    description: `Path parameter: ${param.slice(1)}`,
  }));
}

function generateSwaggerPath(mock: any, rules: any[]): SwaggerPath {
  const method = mock.method.toLowerCase();
  const pathParams = extractPathParameters(mock.path);

  const mockHeaders = parseJsonSafely(mock.headersJson);
  const headerParams: SwaggerParameter[] = Object.keys(mockHeaders).map(
    headerName => ({
      name: headerName,
      in: 'header' as const,
      required: false,
      type: 'string',
      description: `Header: ${headerName}`,
    })
  );

  const responses: { [statusCode: string]: SwaggerResponse } = {};

  const examplesByStatus: { [statusCode: string]: any } = {};

  const defaultStatusCode = mock.status.toString();

  if (!examplesByStatus[defaultStatusCode]) {
    examplesByStatus[defaultStatusCode] = {};
  }

  // Add rule-based examples
  rules.forEach((rule, index) => {
    const ruleBody = parseJsonSafely(rule.bodyTemplate);
    const statusCode = rule.status.toString();

    if (!examplesByStatus[statusCode]) {
      examplesByStatus[statusCode] = {};
    }

    // Create example name based on rule name and status
    const exampleName = rule.name
      ? `rule_${rule.name.toLowerCase().replace(/\s+/g, '_')}`
      : `rule_${index + 1}`;

    const exampleDescription = rule.enabled
      ? `Response from active rule: ${rule.name || `Rule ${index + 1}`}`
      : `Response from inactive rule: ${rule.name || `Rule ${index + 1}`} (disabled)`;

    examplesByStatus[statusCode][exampleName] = {
      summary: rule.name || `Rule ${index + 1}`,
      description: exampleDescription,
      value: ruleBody,
    };
  });

  Object.keys(examplesByStatus).forEach(statusCode => {
    const examples = examplesByStatus[statusCode];
    const firstExample = Object.values(examples)[0] as any;

    responses[statusCode] = {
      description: `Response with status ${statusCode}`,
      content: {
        'application/json': {
          schema: generateSchemaFromExample(firstExample.value),
          examples: examples,
        },
      },
    };
  });

  return {
    [method]: {
      summary: `${mock.method} ${mock.path}`,
      description: `Mock endpoint for ${mock.method} ${mock.path}${
        mock.delayMs > 0 ? ` (${mock.delayMs}ms delay)` : ''
      }`,
      parameters: [...pathParams, ...headerParams],
      responses,
      tags: ['Mocks'],
    },
  };
}

function generateSchemaFromExample(example: any): any {
  if (example === null) return { type: 'null' };
  if (typeof example === 'string') return { type: 'string' };
  if (typeof example === 'number') return { type: 'number' };
  if (typeof example === 'boolean') return { type: 'boolean' };
  if (Array.isArray(example)) {
    return {
      type: 'array',
      items:
        example.length > 0
          ? generateSchemaFromExample(example[0])
          : { type: 'string' },
    };
  }
  if (typeof example === 'object') {
    const properties: any = {};
    Object.keys(example).forEach(key => {
      properties[key] = generateSchemaFromExample(example[key]);
    });
    return {
      type: 'object',
      properties,
    };
  }
  return { type: 'string' };
}

export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const collection = await prisma.collection.findUnique({
      where: { id },
      include: {
        mocks: {
          include: {
            rules: {
              orderBy: { order: 'asc' },
            },
          },
          where: { enabled: true },
        },
      },
    });

    if (!collection) {
      return NextResponse.json(
        { error: 'Collection not found' },
        { status: 404 }
      );
    }

    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const mockBaseUrl = `${baseUrl}/mock/${collection.slug}`;

    const swagger = {
      openapi: '3.0.0',
      info: {
        title: collection.name,
        description: `API documentation for ${collection.name} collection`,
        version: '1.0.0',
      },
      servers: [
        {
          url: mockBaseUrl,
          description: 'Mock Server',
        },
      ],
      paths: {} as { [path: string]: SwaggerPath },
      tags: [
        {
          name: 'Mocks',
          description: 'Mock endpoints',
        },
      ],
      components: {
        schemas: {},
        parameters: {},
      },
    };

    collection.mocks.forEach(mock => {
      let swaggerPath = mock.path.replace(/:([^/]+)/g, '{$1}');

      if (!swaggerPath.startsWith('/')) {
        swaggerPath = '/' + swaggerPath;
      }

      const pathObj = generateSwaggerPath(mock, mock.rules);

      if (swagger.paths[swaggerPath]) {
        Object.assign(swagger.paths[swaggerPath], pathObj);
      } else {
        swagger.paths[swaggerPath] = pathObj;
      }
    });

    return NextResponse.json(swagger, {
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="${collection.slug}-swagger.json"`,
      },
    });
  } catch (error) {
    console.error('Error generating Swagger JSON:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
