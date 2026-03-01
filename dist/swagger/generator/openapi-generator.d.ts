/**
 * OpenAPI 3.1 Generator
 * Generates complete OpenAPI documentation from extracted routes
 */
import { ExtractedRoute } from './route-extractor';
import { JSONSchema } from './schema-generator';
/**
 * OpenAPI 3.1 operation object
 */
interface OpenAPIOperation {
    summary?: string;
    description?: string;
    operationId?: string;
    tags?: string[];
    parameters?: OpenAPIParameter[];
    requestBody?: {
        required?: boolean;
        content: {
            [mediaType: string]: {
                schema: JSONSchema;
            };
        };
    };
    responses: {
        [statusCode: string]: {
            description: string;
            content?: {
                [mediaType: string]: {
                    schema: JSONSchema;
                };
            };
        };
    };
}
/**
 * OpenAPI parameter object
 */
interface OpenAPIParameter {
    name: string;
    in: 'path' | 'query' | 'header' | 'cookie';
    required?: boolean;
    schema: JSONSchema;
    description?: string;
}
/**
 * OpenAPI path item
 */
interface OpenAPIPathItem {
    [method: string]: OpenAPIOperation;
}
/**
 * Complete OpenAPI 3.1 document
 */
export interface OpenAPIDocument {
    openapi: string;
    info: {
        title: string;
        version: string;
        description?: string;
    };
    servers?: Array<{
        url: string;
        description?: string;
    }>;
    paths: {
        [path: string]: OpenAPIPathItem;
    };
    components?: {
        schemas?: Record<string, JSONSchema>;
    };
    tags?: Array<{
        name: string;
        description?: string;
    }>;
}
/**
 * OpenAPI Document Generator
 */
export declare class OpenAPIGenerator {
    private routeExtractor;
    private schemaGenerator;
    private info;
    private servers;
    private tags;
    constructor(title?: string, version?: string);
    /**
     * Set API info
     */
    setInfo(title: string, version: string, description?: string): this;
    /**
     * Add server
     */
    addServer(url: string, description?: string): this;
    /**
     * Add tag
     */
    addTag(name: string, description?: string): this;
    /**
     * Generate OpenAPI document from routes
     */
    generate(routes: ExtractedRoute[]): OpenAPIDocument;
    /**
     * Generate path item from routes
     */
    private generatePathItem;
    /**
     * Generate operation from route
     */
    private generateOperation;
    /**
     * Generate operation ID (unique identifier)
     */
    private generateOperationId;
    /**
     * Generate response definitions
     */
    private generateResponses;
    /**
     * Generate path parameters
     */
    private generatePathParameters;
    /**
     * Parse type string to schema
     */
    private parseTypeString;
    /**
     * Export as JSON
     */
    toJSON(routes: ExtractedRoute[]): string;
    /**
     * Export as YAML (simple format)
     */
    toYAML(routes: ExtractedRoute[]): string;
    /**
     * Convert object to YAML string
     */
    private objectToYAML;
}
export {};
//# sourceMappingURL=openapi-generator.d.ts.map