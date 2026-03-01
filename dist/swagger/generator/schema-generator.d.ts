/**
 * Schema Generator for OpenAPI
 * Converts FreeLang types to JSON Schema format
 */
import { Type } from '../../typechecker/types';
/**
 * JSON Schema object
 */
export interface JSONSchema {
    type?: string;
    properties?: Record<string, JSONSchema>;
    items?: JSONSchema;
    required?: string[];
    description?: string;
    example?: any;
    default?: any;
    enum?: any[];
    format?: string;
    pattern?: string;
    minLength?: number;
    maxLength?: number;
    minimum?: number;
    maximum?: number;
    $ref?: string;
    oneOf?: JSONSchema[];
}
/**
 * Schema registry for reusable schemas
 */
export declare class SchemaGenerator {
    private schemas;
    private typeMap;
    /**
     * Register a type for schema generation
     */
    registerType(name: string, type: Type): void;
    /**
     * Generate schema from FreeLang type
     */
    generateSchema(type: Type | undefined): JSONSchema;
    /**
     * Convert type to JSON Schema
     */
    private typeToSchema;
    /**
     * Convert primitive type to schema
     */
    private primitiveToSchema;
    /**
     * Convert array type to schema
     */
    private arrayToSchema;
    /**
     * Convert struct type to schema
     */
    private structToSchema;
    /**
     * Convert enum type to schema
     */
    private enumToSchema;
    /**
     * Convert Option<T> to schema
     */
    private optionToSchema;
    /**
     * Convert Result<T, E> to schema
     */
    private resultToSchema;
    /**
     * Get all registered schemas
     */
    getSchemas(): Record<string, JSONSchema>;
    /**
     * Register a custom schema
     */
    registerSchema(name: string, schema: JSONSchema): void;
    /**
     * Create a simple object schema
     */
    static createObjectSchema(properties: Record<string, JSONSchema>, required?: string[]): JSONSchema;
    /**
     * Create a string schema with constraints
     */
    static createStringSchema(description?: string, options?: {
        minLength?: number;
        maxLength?: number;
        pattern?: string;
        enum?: string[];
    }): JSONSchema;
    /**
     * Create a number schema with constraints
     */
    static createNumberSchema(description?: string, options?: {
        minimum?: number;
        maximum?: number;
        format?: 'int32' | 'int64' | 'float' | 'double';
    }): JSONSchema;
    /**
     * Create an array schema
     */
    static createArraySchema(itemSchema: JSONSchema, description?: string): JSONSchema;
}
//# sourceMappingURL=schema-generator.d.ts.map