"use strict";
/**
 * Schema Generator for OpenAPI
 * Converts FreeLang types to JSON Schema format
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.SchemaGenerator = void 0;
/**
 * Schema registry for reusable schemas
 */
class SchemaGenerator {
    constructor() {
        this.schemas = new Map();
        this.typeMap = new Map();
    }
    /**
     * Register a type for schema generation
     */
    registerType(name, type) {
        this.typeMap.set(name, type);
    }
    /**
     * Generate schema from FreeLang type
     */
    generateSchema(type) {
        if (!type) {
            return { type: 'object' };
        }
        return this.typeToSchema(type);
    }
    /**
     * Convert type to JSON Schema
     */
    typeToSchema(type) {
        if (!type || typeof type !== 'object') {
            return { type: 'string' };
        }
        const kind = type.kind;
        switch (kind) {
            case 'PrimitiveType':
                return this.primitiveToSchema(type);
            case 'ArrayType':
                return this.arrayToSchema(type);
            case 'StructType':
                return this.structToSchema(type);
            case 'EnumType':
                return this.enumToSchema(type);
            case 'OptionType':
                return this.optionToSchema(type);
            case 'ResultType':
                return this.resultToSchema(type);
            default:
                return { type: 'object' };
        }
    }
    /**
     * Convert primitive type to schema
     */
    primitiveToSchema(type) {
        const name = type.name || '';
        switch (name) {
            case 'number':
                return { type: 'number' };
            case 'string':
                return { type: 'string' };
            case 'bool':
                return { type: 'boolean' };
            case 'void':
                return { type: 'null' };
            default:
                return { type: 'string' };
        }
    }
    /**
     * Convert array type to schema
     */
    arrayToSchema(type) {
        const itemSchema = this.typeToSchema(type.elementType);
        return {
            type: 'array',
            items: itemSchema,
        };
    }
    /**
     * Convert struct type to schema
     */
    structToSchema(type) {
        const name = type.name || 'Object';
        const properties = {};
        const required = [];
        if (type.fields instanceof Map) {
            type.fields.forEach((field, fieldName) => {
                properties[fieldName] = this.typeToSchema(field.type);
                if (!field.mutable || field.required) {
                    required.push(fieldName);
                }
            });
        }
        else if (typeof type.fields === 'object') {
            Object.entries(type.fields).forEach(([fieldName, _field]) => {
                const field = _field;
                properties[fieldName] = this.typeToSchema(field.type);
                if (!field?.mutable || field?.required) {
                    required.push(fieldName);
                }
            });
        }
        // Store in schema registry
        const schema = {
            type: 'object',
            properties,
        };
        if (required.length > 0) {
            schema.required = required;
        }
        this.schemas.set(name, schema);
        return { $ref: `#/components/schemas/${name}` };
    }
    /**
     * Convert enum type to schema
     */
    enumToSchema(type) {
        const variants = [];
        if (type.variants instanceof Map) {
            type.variants.forEach((_, key) => {
                variants.push(key);
            });
        }
        else if (typeof type.variants === 'object') {
            Object.keys(type.variants).forEach((key) => {
                variants.push(key);
            });
        }
        return {
            type: 'string',
            enum: variants,
        };
    }
    /**
     * Convert Option<T> to schema
     */
    optionToSchema(type) {
        if (type.innerType) {
            const schema = this.typeToSchema(type.innerType);
            // Option types allow null
            return {
                oneOf: [schema, { type: 'null' }],
            };
        }
        return { type: 'null' };
    }
    /**
     * Convert Result<T, E> to schema
     */
    resultToSchema(type) {
        // Result types are typically represented as oneOf Ok or Err
        const okSchema = type.okType ? this.typeToSchema(type.okType) : { type: 'object' };
        const errSchema = type.errType
            ? this.typeToSchema(type.errType)
            : { type: 'string' };
        return {
            oneOf: [
                {
                    type: 'object',
                    properties: {
                        Ok: okSchema,
                    },
                },
                {
                    type: 'object',
                    properties: {
                        Err: errSchema,
                    },
                },
            ],
        };
    }
    /**
     * Get all registered schemas
     */
    getSchemas() {
        const result = {};
        this.schemas.forEach((schema, name) => {
            result[name] = schema;
        });
        return result;
    }
    /**
     * Register a custom schema
     */
    registerSchema(name, schema) {
        this.schemas.set(name, schema);
    }
    /**
     * Create a simple object schema
     */
    static createObjectSchema(properties, required) {
        const schema = {
            type: 'object',
            properties,
        };
        if (required && required.length > 0) {
            schema.required = required;
        }
        return schema;
    }
    /**
     * Create a string schema with constraints
     */
    static createStringSchema(description, options) {
        const schema = {
            type: 'string',
        };
        if (description)
            schema.description = description;
        if (options?.minLength)
            schema.minLength = options.minLength;
        if (options?.maxLength)
            schema.maxLength = options.maxLength;
        if (options?.pattern)
            schema.pattern = options.pattern;
        if (options?.enum)
            schema.enum = options.enum;
        return schema;
    }
    /**
     * Create a number schema with constraints
     */
    static createNumberSchema(description, options) {
        const schema = {
            type: 'number',
        };
        if (description)
            schema.description = description;
        if (options?.minimum !== undefined)
            schema.minimum = options.minimum;
        if (options?.maximum !== undefined)
            schema.maximum = options.maximum;
        if (options?.format)
            schema.format = options.format;
        return schema;
    }
    /**
     * Create an array schema
     */
    static createArraySchema(itemSchema, description) {
        const schema = {
            type: 'array',
            items: itemSchema,
        };
        if (description)
            schema.description = description;
        return schema;
    }
}
exports.SchemaGenerator = SchemaGenerator;
//# sourceMappingURL=schema-generator.js.map