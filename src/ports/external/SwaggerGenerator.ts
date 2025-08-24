export interface SwaggerGenerator {
  generateForCollection(collectionId: string): Promise<object>;
}
