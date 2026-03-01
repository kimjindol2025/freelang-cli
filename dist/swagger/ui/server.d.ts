/**
 * Swagger UI Server
 * Hosts Swagger UI and serves OpenAPI documentation
 */
import * as http from 'http';
import { OpenAPIDocument } from '../generator/openapi-generator';
/**
 * Configuration for Swagger UI
 */
export interface SwaggerUIConfig {
    title?: string;
    url?: string;
    urls?: Array<{
        url: string;
        name: string;
    }>;
    customCss?: string;
    customJs?: string;
    swaggerOptions?: Record<string, any>;
}
/**
 * Swagger UI Server
 * Hosts interactive API documentation
 */
export declare class SwaggerUIServer {
    /**
     * Generate Swagger UI HTML
     */
    static generateHTML(config: SwaggerUIConfig, apiDocsUrl?: string): string;
    /**
     * Create middleware for Swagger UI
     */
    static createMiddleware(openApiDoc: OpenAPIDocument, config?: SwaggerUIConfig): (req: http.IncomingMessage, res: http.ServerResponse) => void;
    /**
     * Create a standalone Swagger UI server
     */
    static createServer(openApiDoc: OpenAPIDocument, port?: number, config?: SwaggerUIConfig): http.Server;
    /**
     * Start Swagger UI server
     */
    static startServer(openApiDoc: OpenAPIDocument, port?: number, config?: SwaggerUIConfig): Promise<http.Server>;
}
//# sourceMappingURL=server.d.ts.map