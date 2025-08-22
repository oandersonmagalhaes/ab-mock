'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { CodeEditor } from './CodeEditor';
import Card from './Card';
import Dialog from './Dialog';

interface SwaggerFile {
  content: string;
  filename: string;
  isValid: boolean;
  parsedContent?: any;
}

interface SwaggerImporterProps {
  onSwaggerLoaded?: (swaggerData: SwaggerFile) => void;
  className?: string;
}

export default function SwaggerImporter({
  onSwaggerLoaded,
  className = '',
}: SwaggerImporterProps) {
  const router = useRouter();
  const [swaggerFile, setSwaggerFile] = useState<SwaggerFile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [creationProgress, setCreationProgress] = useState<string>('');
  const [showCreationDialog, setShowCreationDialog] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);

  const generateCollectionPreview = useCallback((parsedContent: any) => {
    if (!parsedContent?.paths) return null;

    const collectionName =
      parsedContent.info?.title || 'Imported API Collection';
    const paths = parsedContent.paths;

    return {
      collectionName,
      baseUrl: parsedContent.host
        ? `${parsedContent.schemes?.[0] || 'https'}://${parsedContent.host}${parsedContent.basePath || ''}`
        : '',
      paths: Object.entries(paths)
        .map(([path, pathItem]: [string, any]) => {
          // Convert {id} format to :id format
          const convertedPath = path.replace(/\{([^}]+)\}/g, ':$1');

          return {
            path: convertedPath,
            methods: Object.entries(pathItem)
              .filter(([method]) => method.toUpperCase() !== 'PARAMETERS')
              .map(([method, operation]: [string, any]) => {
                // Look for example name in the operation
                const exampleName =
                  operation.summary ||
                  operation.operationId ||
                  operation['x-example-name'] ||
                  `${method.toUpperCase()} ${convertedPath}`;

                // Extract examples from responses
                const examples = [];
                if (operation.responses) {
                  for (const [statusCode, response] of Object.entries(
                    operation.responses
                  )) {
                    const responseObj = response as any;

                    // Check for examples in response (OpenAPI 3.0+ format)
                    if (responseObj.content) {
                      // OpenAPI 3.0+ format: response.content['media-type'].examples
                      for (const [mediaType, mediaTypeObj] of Object.entries(
                        responseObj.content
                      )) {
                        const mediaContent = mediaTypeObj as any;
                        if (mediaContent.examples) {
                          for (const [exampleKey, exampleObj] of Object.entries(
                            mediaContent.examples
                          )) {
                            const example = exampleObj as any;
                            examples.push({
                              name: example.summary || exampleKey,
                              statusCode: parseInt(statusCode),
                              content:
                                example.value || example.externalValue || {},
                              description: example.description || '',
                              mediaType: mediaType,
                            });
                          }
                        } else if (mediaContent.example) {
                          // Single example in media type
                          examples.push({
                            name: `${statusCode} Example`,
                            statusCode: parseInt(statusCode),
                            content: mediaContent.example,
                            description: responseObj.description || '',
                            mediaType: mediaType,
                          });
                        }
                      }
                    } else if (responseObj.examples) {
                      // Swagger 2.0 format: response.examples
                      for (const [exampleKey, exampleValue] of Object.entries(
                        responseObj.examples
                      )) {
                        examples.push({
                          name: exampleKey,
                          statusCode: parseInt(statusCode),
                          content: exampleValue,
                          description: responseObj.description || '',
                          mediaType: exampleKey,
                        });
                      }
                    } else if (responseObj.example) {
                      // Single example
                      examples.push({
                        name: `${statusCode} Response`,
                        statusCode: parseInt(statusCode),
                        content: responseObj.example,
                        description: responseObj.description || '',
                        mediaType: 'application/json',
                      });
                    } else {
                      // Default example if none provided
                      examples.push({
                        name: `${statusCode} Response`,
                        statusCode: parseInt(statusCode),
                        content: {
                          message: `${statusCode} response`,
                          status: statusCode,
                        },
                        description: responseObj.description || '',
                        mediaType: 'application/json',
                      });
                    }
                  }
                }

                // If no examples found, create a default one
                if (examples.length === 0) {
                  examples.push({
                    name: 'Default Response',
                    statusCode: 200,
                    content: {
                      message: 'Success response',
                      operationId: operation.operationId,
                    },
                    description: 'Default success response',
                  });
                }

                return {
                  method: method.toUpperCase(),
                  summary:
                    operation.summary ||
                    `${method.toUpperCase()} ${convertedPath}`,
                  description: operation.description || '',
                  operationId:
                    operation.operationId ||
                    `${method}_${convertedPath.replace(/[^a-zA-Z0-9]/g, '_')}`,
                  exampleName: exampleName,
                  examples: examples,
                  responses: operation.responses
                    ? Object.keys(operation.responses)
                    : ['200'],
                  parameters: operation.parameters || [],
                };
              }),
          };
        })
        .filter(pathItem => pathItem.methods.length > 0),
    };
  }, []);

  const validateSwaggerContent = useCallback(
    (
      content: string
    ): { isValid: boolean; parsedContent?: any; error?: string } => {
      try {
        const parsed = JSON.parse(content);

        // Basic Swagger/OpenAPI validation
        if (!parsed.swagger && !parsed.openapi) {
          return {
            isValid: false,
            error:
              'Not a valid Swagger/OpenAPI document. Missing swagger or openapi field.',
          };
        }

        if (!parsed.info) {
          return { isValid: false, error: 'Missing required "info" field.' };
        }

        if (!parsed.paths) {
          return { isValid: false, error: 'Missing required "paths" field.' };
        }

        return { isValid: true, parsedContent: parsed };
      } catch {
        return { isValid: false, error: 'Invalid JSON format.' };
      }
    },
    []
  );

  const handleContentChange = useCallback(
    (content: string) => {
      setInputValue(content);
      setError(null);

      if (!content.trim()) {
        setSwaggerFile(null);
        return;
      }

      const validation = validateSwaggerContent(content);

      const newSwaggerFile: SwaggerFile = {
        content,
        filename: 'swagger.json',
        isValid: validation.isValid,
        parsedContent: validation.parsedContent,
      };

      if (!validation.isValid) {
        setError(validation.error || 'Invalid Swagger file');
      }

      setSwaggerFile(newSwaggerFile);
      onSwaggerLoaded?.(newSwaggerFile);
    },
    [validateSwaggerContent, onSwaggerLoaded]
  );

  const clearSwagger = useCallback(() => {
    setInputValue('');
    setSwaggerFile(null);
    setError(null);
  }, []);

  const createCollection = useCallback(async () => {
    if (!swaggerFile?.isValid || !swaggerFile.parsedContent) {
      setError('No valid Swagger file to create collection from');
      return;
    }

    setIsCreating(true);
    setError(null);
    setShowCreationDialog(true);

    try {
      const preview = generateCollectionPreview(swaggerFile.parsedContent);
      if (!preview) {
        throw new Error('Failed to generate collection preview');
      }

      // Step 1: Create Collection
      setCreationProgress(`Creating collection ${preview.collectionName}...`);
      const collectionData = {
        name: preview.collectionName,
        slug: preview.collectionName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, ''),
        imageUrl: null,
      };

      const collectionResponse = await fetch('/api/admin/collections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(collectionData),
      });

      if (!collectionResponse.ok) {
        let errorMessage = 'Failed to create collection';
        try {
          const errorData = await collectionResponse.json();
          errorMessage = errorData.error || errorMessage;
        } catch {
          errorMessage = (await collectionResponse.text()) || errorMessage;
        }
        throw new Error(errorMessage);
      }

      const createdCollection = await collectionResponse.json();

      // Step 2: Create Mocks for each path
      for (const pathItem of preview.paths) {
        setCreationProgress(
          `Creating mock ${pathItem.path} to ${preview.collectionName}...`
        );

        for (const method of pathItem.methods) {
          // Use the first example for the initial mock creation
          const firstExample = method.examples?.[0];
          const mockData = {
            collectionId: createdCollection.id,
            method: method.method.toUpperCase(),
            path: pathItem.path,
            status: firstExample?.statusCode || 200,
            delayMs: 0,
            headersJson: JSON.stringify({
              'content-type': firstExample?.mediaType || 'application/json',
            }),
            bodyTemplate: JSON.stringify(
              firstExample?.content || {
                message: method.summary || 'Mock response',
                operationId: method.operationId,
                path: pathItem.path,
                method: method.method,
                description: method.description || '',
              }
            ),
            initialRuleName:
              firstExample?.name ||
              method.exampleName ||
              `${method.method.toUpperCase()} ${pathItem.path}`,
          };

          const mockResponse = await fetch('/api/admin/mocks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(mockData),
          });

          if (!mockResponse.ok) {
            console.warn(
              `Failed to create mock for ${method.method} ${pathItem.path}`
            );
            continue;
          }

          const createdMock = await mockResponse.json();

          // Create additional rules for each remaining example (excluding the first one which is already created)
          if (method.examples && method.examples.length > 1) {
            setCreationProgress(
              `Creating example rules for ${pathItem.path}...`
            );

            for (let i = 1; i < method.examples.length; i++) {
              const example = method.examples[i];
              const additionalRuleData = {
                name: example.name,
                status: example.statusCode,
                enabled: false, // Additional rules are disabled by default
                whenJson: JSON.stringify({}),
                headersJson: JSON.stringify({
                  'content-type': example.mediaType || 'application/json',
                }),
                bodyTemplate: JSON.stringify(example.content),
                delayMs: 0,
              };

              const ruleResponse = await fetch(
                `/api/admin/mocks/${createdMock.id}/rules`,
                {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(additionalRuleData),
                }
              );

              if (!ruleResponse.ok) {
                console.warn(
                  `Failed to create rule for example "${example.name}" on ${method.method} ${pathItem.path}`
                );
              }
            }
          }
        }
      }

      setCreationProgress('Creation completed successfully!');

      // Wait a bit to show completion message
      setTimeout(() => {
        setShowCreationDialog(false);
        router.push(`/collections/${createdCollection.id}`);
      }, 1500);
    } catch (error) {
      console.error('Error creating collection:', error);
      setError(
        error instanceof Error
          ? error.message
          : 'Failed to create collection. Please try again.'
      );
      setShowCreationDialog(false);
    } finally {
      setIsCreating(false);
    }
  }, [swaggerFile, generateCollectionPreview, router]);

  const handleFileUpload = useCallback(
    (file: File) => {
      setIsLoading(true);
      setError(null);

      const reader = new FileReader();
      reader.onload = event => {
        const content = event.target?.result as string;
        if (content) {
          // Always update the editor content first
          setInputValue(content);

          // Force the content change handler to process the new content
          // This ensures the validation and preview update even if the same content was cached
          handleContentChange(content);

          // Create a new swagger file with the actual filename
          const validation = validateSwaggerContent(content);
          const newSwaggerFile: SwaggerFile = {
            content,
            filename: file.name,
            isValid: validation.isValid,
            parsedContent: validation.parsedContent,
          };

          setSwaggerFile(newSwaggerFile);
          onSwaggerLoaded?.(newSwaggerFile);
        }
        setIsLoading(false);
      };

      reader.onerror = () => {
        setError(`Failed to read file: ${file.name}`);
        setIsLoading(false);
      };

      reader.readAsText(file);
    },
    [validateSwaggerContent, onSwaggerLoaded, handleContentChange]
  );

  const handleFileInputChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) {
        // Validate file type before reading
        if (
          file.type === 'application/json' ||
          file.name.endsWith('.json') ||
          file.name.endsWith('.yaml') ||
          file.name.endsWith('.yml')
        ) {
          handleFileUpload(file);
        } else {
          setError('Please select a JSON or YAML file (.json, .yaml, .yml)');
        }
      }
      // Reset the input so the same file can be selected again
      event.target.value = '';
    },
    [handleFileUpload]
  );

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      setIsDragOver(false);

      const files = event.dataTransfer.files;
      if (files.length > 0) {
        const file = files[0];
        if (
          file.type === 'application/json' ||
          file.name.endsWith('.json') ||
          file.name.endsWith('.yaml') ||
          file.name.endsWith('.yml')
        ) {
          handleFileUpload(file);
        } else {
          setError('Please upload a JSON or YAML file (.json, .yaml, .yml)');
        }
      }
    },
    [handleFileUpload]
  );

  return (
    <div className={`space-y-4 ${className}`}>
      <Card>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">
              Swagger/OpenAPI Importer
            </h3>
            <div className="flex gap-2">
              <button
                onClick={clearSwagger}
                className="px-3 py-1 text-sm bg-gray-600 hover:bg-gray-700 text-white rounded transition-colors"
              >
                Clear
              </button>
            </div>
          </div>

          {/* File Upload Area */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="block text-sm font-medium text-gray-300">
                Upload Swagger/OpenAPI file:
              </label>
              <input
                type="file"
                accept=".json,.yaml,.yml,application/json,text/yaml"
                onChange={handleFileInputChange}
                className="hidden"
                id="swagger-file-input"
                disabled={isLoading}
              />
            </div>

            {/* Show current file info */}
            {swaggerFile && swaggerFile.filename !== 'swagger.json' && (
              <div className="flex items-center space-x-2 text-sm">
                <span className="text-gray-400">Loaded file:</span>
                <code className="bg-gray-800 px-2 py-1 rounded text-green-400">
                  {swaggerFile.filename}
                </code>
              </div>
            )}

            {/* Drag and Drop Area */}
            <div
              className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                isLoading
                  ? 'border-gray-600 bg-gray-800/50 cursor-not-allowed'
                  : isDragOver
                    ? 'border-blue-400 bg-blue-900/20'
                    : 'border-gray-600 hover:border-gray-500'
              }`}
              onDragOver={!isLoading ? handleDragOver : undefined}
              onDragLeave={!isLoading ? handleDragLeave : undefined}
              onDrop={!isLoading ? handleDrop : undefined}
            >
              <div className="space-y-2">
                <svg
                  className="mx-auto h-8 w-8 text-gray-400"
                  stroke="currentColor"
                  fill="none"
                  viewBox="0 0 48 48"
                >
                  <path
                    d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                {isLoading ? (
                  <div className="text-sm text-gray-300">
                    <span>Reading file...</span>
                  </div>
                ) : (
                  <>
                    <div className="text-sm text-gray-300">
                      <span>Drag and drop your Swagger file here, or </span>
                      <label
                        htmlFor="swagger-file-input"
                        className="text-blue-400 hover:text-blue-300 cursor-pointer underline"
                      >
                        browse
                      </label>
                    </div>
                    <p className="text-xs text-gray-400">
                      Supports JSON, YAML files (.json, .yaml, .yml)
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center">
            <div className="flex-1 border-t border-gray-600"></div>
            <span className="px-3 text-xs text-gray-400 bg-gray-800">OR</span>
            <div className="flex-1 border-t border-gray-600"></div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-300">
              Paste your Swagger/OpenAPI specification:
            </label>
            <CodeEditor
              value={inputValue}
              language="json"
              height={200}
              onChange={handleContentChange}
            />
          </div>

          {error && (
            <div className="p-3 bg-red-900/50 border border-red-700 rounded text-red-200 text-sm">
              <strong>Error:</strong> {error}
            </div>
          )}

          {swaggerFile && swaggerFile.isValid && (
            <div className="space-y-3">
              <div className="p-3 bg-green-900/50 border border-green-700 rounded text-green-200 text-sm">
                <strong>✓ Valid Swagger/OpenAPI document loaded</strong>
              </div>

              {/* Collection Preview */}
              {(() => {
                const preview = generateCollectionPreview(
                  swaggerFile.parsedContent
                );
                if (!preview) return null;

                return (
                  <div className="space-y-4">
                    <div className="border border-blue-600/30 rounded-lg p-4 bg-blue-900/10">
                      <h3 className="text-lg font-semibold text-blue-400 mb-3 flex items-center">
                        <svg
                          className="w-5 h-5 mr-2"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Preview Collection
                      </h3>

                      <div className="space-y-3">
                        {/* Collection Header */}
                        <div className="border-l-4 border-blue-500 pl-4">
                          <h4 className="text-white font-medium text-base">
                            {preview.collectionName}
                          </h4>
                          {preview.baseUrl && (
                            <p className="text-sm text-gray-400 mt-1">
                              Base URL:{' '}
                              <code className="bg-gray-800 px-1 rounded">
                                {preview.baseUrl}
                              </code>
                            </p>
                          )}
                        </div>

                        {/* Paths and Methods */}
                        <div className="space-y-3">
                          {preview.paths.map((pathItem, pathIndex) => (
                            <div
                              key={pathIndex}
                              className="border border-gray-700 rounded p-3 bg-gray-900/50"
                            >
                              <h5 className="text-white font-medium mb-2 flex items-center">
                                <svg
                                  className="w-4 h-4 mr-2 text-green-400"
                                  fill="currentColor"
                                  viewBox="0 0 20 20"
                                >
                                  <path
                                    fillRule="evenodd"
                                    d="M3 3a1 1 0 000 2v8a2 2 0 002 2h2.586l-1.293 1.293a1 1 0 101.414 1.414L10 15.414l2.293 2.293a1 1 0 001.414-1.414L12.414 15H15a2 2 0 002-2V5a1 1 0 100-2H3zm11.707 4.707a1 1 0 00-1.414-1.414L10 9.586 8.707 8.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                    clipRule="evenodd"
                                  />
                                </svg>
                                <code className="bg-gray-800 px-2 py-1 rounded text-green-400">
                                  {pathItem.path}
                                </code>
                              </h5>

                              <div className="space-y-2 ml-6">
                                {pathItem.methods.map((method, methodIndex) => (
                                  <div
                                    key={methodIndex}
                                    className="flex items-start space-x-3"
                                  >
                                    <span
                                      className={`px-2 py-1 text-xs font-mono rounded text-white ${
                                        method.method === 'GET'
                                          ? 'bg-blue-600'
                                          : method.method === 'POST'
                                            ? 'bg-green-600'
                                            : method.method === 'PUT'
                                              ? 'bg-orange-600'
                                              : method.method === 'DELETE'
                                                ? 'bg-red-600'
                                                : method.method === 'PATCH'
                                                  ? 'bg-purple-600'
                                                  : 'bg-gray-600'
                                      }`}
                                    >
                                      {method.method}
                                    </span>
                                    <div className="flex-1 min-w-0">
                                      <p className="text-white text-sm font-medium">
                                        {method.summary}
                                      </p>
                                      {method.description && (
                                        <p className="text-gray-400 text-xs mt-1">
                                          {method.description}
                                        </p>
                                      )}
                                      <div className="flex flex-wrap gap-2 mt-2">
                                        {method.examples?.map(
                                          (example, exampleIndex) => (
                                            <span
                                              key={exampleIndex}
                                              className="bg-blue-700 text-blue-200 px-2 py-1 text-xs rounded"
                                              title={example.description}
                                            >
                                              {example.name} (
                                              {example.statusCode})
                                            </span>
                                          )
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Summary */}
                        <div className="border-t border-gray-700 pt-3 mt-4">
                          <div className="grid grid-cols-3 gap-4 text-center">
                            <div>
                              <div className="text-2xl font-bold text-blue-400">
                                1
                              </div>
                              <div className="text-xs text-gray-400">
                                Collection
                              </div>
                            </div>
                            <div>
                              <div className="text-2xl font-bold text-green-400">
                                {preview.paths.length}
                              </div>
                              <div className="text-xs text-gray-400">
                                Mock{preview.paths.length !== 1 ? 's' : ''}
                              </div>
                            </div>
                            <div>
                              <div className="text-2xl font-bold text-purple-400">
                                {preview.paths.reduce(
                                  (total, path) =>
                                    total +
                                    path.methods.reduce(
                                      (methodTotal, method) =>
                                        methodTotal +
                                        (method.examples?.length || 0),
                                      0
                                    ),
                                  0
                                )}
                              </div>
                              <div className="text-xs text-gray-400">
                                Rule
                                {preview.paths.reduce(
                                  (total, path) =>
                                    total +
                                    path.methods.reduce(
                                      (methodTotal, method) =>
                                        methodTotal +
                                        (method.examples?.length || 0),
                                      0
                                    ),
                                  0
                                ) !== 1
                                  ? 's'
                                  : ''}
                              </div>
                            </div>
                          </div>

                          {/* Create Collection Button */}
                          <div className="mt-6 flex justify-center">
                            <button
                              onClick={createCollection}
                              disabled={isCreating || !swaggerFile?.isValid}
                              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors flex items-center space-x-2"
                            >
                              {isCreating ? (
                                <>
                                  <svg
                                    className="animate-spin h-4 w-4"
                                    viewBox="0 0 24 24"
                                  >
                                    <circle
                                      className="opacity-25"
                                      cx="12"
                                      cy="12"
                                      r="10"
                                      stroke="currentColor"
                                      strokeWidth="4"
                                      fill="none"
                                    />
                                    <path
                                      className="opacity-75"
                                      fill="currentColor"
                                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                    />
                                  </svg>
                                  <span>Creating Collection...</span>
                                </>
                              ) : (
                                <>
                                  <svg
                                    className="h-4 w-4"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M12 4v16m8-8H4"
                                    />
                                  </svg>
                                  <span>Create Collection</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      </Card>

      {/* Creation Progress Dialog */}
      <Dialog
        isOpen={showCreationDialog}
        onClose={() => {}}
        title="Creating Collection"
        maxWidth="md"
      >
        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <svg
              className="animate-spin h-5 w-5 text-blue-500"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <span className="text-white">{creationProgress}</span>
          </div>
          <div className="text-sm text-gray-400">
            Please wait while we create your collection from the Swagger file...
          </div>
        </div>
      </Dialog>
    </div>
  );
}

export type { SwaggerFile };
