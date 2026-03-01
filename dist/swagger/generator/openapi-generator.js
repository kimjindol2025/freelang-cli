"use strict";
/**
 * OpenAPI 3.1 Generator
 * Generates complete OpenAPI documentation from extracted routes
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpenAPIGenerator = void 0;
const route_extractor_1 = require("./route-extractor");
const schema_generator_1 = require("./schema-generator");
/**
 * OpenAPI Document Generator
 */
class OpenAPIGenerator {
    constructor(title = 'API', version = '1.0.0') {
        this.servers = [];
        this.tags = new Map();
        this.routeExtractor = new route_extractor_1.RouteExtractor();
        this.schemaGenerator = new schema_generator_1.SchemaGenerator();
        this.info = { title, version };
    }
    /**
     * Set API info
     */
    setInfo(title, version, description) {
        this.info = { title, version, description };
        return this;
    }
    /**
     * Add server
     */
    addServer(url, description) {
        this.servers.push({ url, description });
        return this;
    }
    /**
     * Add tag
     */
    addTag(name, description) {
        this.tags.set(name, description || '');
        return this;
    }
    /**
     * Generate OpenAPI document from routes
     */
    generate(routes) {
        const paths = {};
        // Group routes by path
        const routesByPath = new Map();
        for (const route of routes) {
            if (!routesByPath.has(route.path)) {
                routesByPath.set(route.path, []);
            }
            routesByPath.get(route.path).push(route);
        }
        // Generate path items
        for (const [path, pathRoutes] of routesByPath) {
            paths[path] = this.generatePathItem(path, pathRoutes);
        }
        // Build document
        const document = {
            openapi: '3.1.0',
            info: this.info,
            paths,
        };
        // Add servers if any
        if (this.servers.length > 0) {
            document.servers = this.servers;
        }
        // Add schemas
        const schemas = this.schemaGenerator.getSchemas();
        if (Object.keys(schemas).length > 0) {
            document.components = { schemas };
        }
        // Add tags
        if (this.tags.size > 0) {
            document.tags = Array.from(this.tags.entries()).map(([name, description]) => ({
                name,
                description,
            }));
        }
        return document;
    }
    /**
     * Generate path item from routes
     */
    generatePathItem(path, routes) {
        const item = {};
        for (const route of routes) {
            item[route.method.toLowerCase()] = this.generateOperation(route);
        }
        return item;
    }
    /**
     * Generate operation from route
     */
    generateOperation(route) {
        const operation = {
            operationId: this.generateOperationId(route),
            responses: this.generateResponses(route),
        };
        // Add description if available
        if (route.description) {
            operation.description = route.description;
            operation.summary = route.description.split('\n')[0];
        }
        else {
            operation.summary = `${route.method} ${route.path}`;
        }
        // Add tags if available
        if (route.tags && route.tags.length > 0) {
            operation.tags = route.tags;
        }
        // Add path parameters
        if (route.pathParams.length > 0) {
            operation.parameters = this.generatePathParameters(route.pathParams);
        }
        // Add request body for POST/PUT/PATCH
        if (['POST', 'PUT', 'PATCH'].includes(route.method) &&
            route.requestBody) {
            operation.requestBody = {
                required: true,
                content: {
                    'application/json': {
                        schema: this.parseTypeString(route.requestBody.type),
                    },
                },
            };
        }
        return operation;
    }
    /**
     * Generate operation ID (unique identifier)
     */
    generateOperationId(route) {
        const methodLower = route.method.toLowerCase();
        const pathClean = route.path
            .replace(/\//g, '_')
            .replace(/:/g, '')
            .replace(/^_/, '');
        return `${methodLower}_${pathClean}`;
    }
    /**
     * Generate response definitions
     */
    generateResponses(route) {
        const responses = {};
        // Default success responses based on method
        switch (route.method) {
            case 'GET':
                responses['200'] = {
                    description: 'Success',
                    content: {
                        'application/json': {
                            schema: { type: 'object' },
                        },
                    },
                };
                break;
            case 'POST':
                responses['201'] = {
                    description: 'Created',
                    content: {
                        'application/json': {
                            schema: { type: 'object' },
                        },
                    },
                };
                break;
            case 'PUT':
            case 'PATCH':
                responses['200'] = {
                    description: 'Success',
                    content: {
                        'application/json': {
                            schema: { type: 'object' },
                        },
                    },
                };
                break;
            case 'DELETE':
                responses['204'] = {
                    description: 'No Content',
                };
                responses['200'] = {
                    description: 'Success',
                    content: {
                        'application/json': {
                            schema: { type: 'object' },
                        },
                    },
                };
                break;
        }
        // Add error responses
        responses['400'] = {
            description: 'Bad Request',
            content: {
                'application/json': {
                    schema: {
                        type: 'object',
                        properties: {
                            error: { type: 'string' },
                        },
                    },
                },
            },
        };
        responses['404'] = {
            description: 'Not Found',
            content: {
                'application/json': {
                    schema: {
                        type: 'object',
                        properties: {
                            error: { type: 'string' },
                        },
                    },
                },
            },
        };
        responses['500'] = {
            description: 'Internal Server Error',
            content: {
                'application/json': {
                    schema: {
                        type: 'object',
                        properties: {
                            error: { type: 'string' },
                        },
                    },
                },
            },
        };
        // Use custom responses if provided
        if (route.responses) {
            Object.entries(route.responses).forEach(([statusCode, response]) => {
                responses[statusCode] = {
                    description: response.description || `Response ${statusCode}`,
                    content: {
                        'application/json': {
                            schema: this.parseTypeString(response.type),
                        },
                    },
                };
            });
        }
        return responses;
    }
    /**
     * Generate path parameters
     */
    generatePathParameters(paramNames) {
        return paramNames.map((name) => ({
            name,
            in: 'path',
            required: true,
            schema: { type: 'string' },
            description: `Path parameter: ${name}`,
        }));
    }
    /**
     * Parse type string to schema
     */
    parseTypeString(typeStr) {
        switch (typeStr.toLowerCase()) {
            case 'number':
            case 'int':
                return { type: 'number' };
            case 'string':
                return { type: 'string' };
            case 'bool':
            case 'boolean':
                return { type: 'boolean' };
            case 'object':
                return { type: 'object' };
            default:
                return { type: 'object' };
        }
    }
    /**
     * Export as JSON
     */
    toJSON(routes) {
        const doc = this.generate(routes);
        return JSON.stringify(doc, null, 2);
    }
    /**
     * Export as YAML (simple format)
     */
    toYAML(routes) {
        const doc = this.generate(routes);
        return this.objectToYAML(doc, 0);
    }
    /**
     * Convert object to YAML string
     */
    objectToYAML(obj, indent) {
        const spaces = ' '.repeat(indent);
        const nextSpaces = ' '.repeat(indent + 2);
        let yaml = '';
        if (Array.isArray(obj)) {
            obj.forEach((item) => {
                yaml += `${spaces}- ${typeof item === 'object' ? '\n' : ''}`;
                yaml += this.objectToYAML(item, indent + 2);
            });
        }
        else if (typeof obj === 'object' && obj !== null) {
            Object.entries(obj).forEach(([key, value]) => {
                yaml += `${spaces}${key}: `;
                if (typeof value === 'object' && value !== null) {
                    yaml += `\n${this.objectToYAML(value, indent + 2)}`;
                }
                else {
                    yaml += `${value}\n`;
                }
            });
        }
        else {
            yaml = `${obj}`;
        }
        return yaml;
    }
}
exports.OpenAPIGenerator = OpenAPIGenerator;
//# sourceMappingURL=openapi-generator.js.map