/**
 * Swagger UI Runtime Integration
 * Integrates Swagger UI with HTTP server at runtime
 */
import * as http from 'http';
import { SwaggerUIServer, SwaggerUIConfig } from '../ui/server';
import { OpenAPIDocument } from '../generator/openapi-generator';
import { ExtractedRoute } from '../generator/route-extractor';
/**
 * Swagger integration options
 */
export interface SwaggerIntegrationConfig extends SwaggerUIConfig {
    enabled?: boolean;
    path?: string;
    apiDocsPath?: string;
    routes?: ExtractedRoute[];
}
/**
 * Runtime Swagger Integration
 * Attach Swagger UI to existing HTTP server
 */
export declare class SwaggerIntegration {
    private server;
    private originalRequestListener;
    private swaggerUiMiddleware;
    private openApiDoc;
    private enabled;
    constructor(server: http.Server, openApiDoc: OpenAPIDocument, config?: SwaggerIntegrationConfig);
    /**
     * Enable Swagger UI
     */
    enable(): void;
    /**
     * Disable Swagger UI
     */
    disable(): void;
    /**
     * Check if Swagger UI is enabled
     */
    isEnabled(): boolean;
    /**
     * Update OpenAPI document
     */
    updateDocument(openApiDoc: OpenAPIDocument): void;
    /**
     * Static method: Enable Swagger on server
     */
    static enableUI(server: http.Server, openApiDoc: OpenAPIDocument, config?: SwaggerIntegrationConfig): SwaggerIntegration;
    /**
     * Static method: Create Swagger config from routes
     */
    static createConfigFromRoutes(routes: ExtractedRoute[], apiTitle?: string, apiVersion?: string): OpenAPIDocument;
}
/**
 * Simple function to add Swagger UI to server
 */
export declare function enableSwagger(server: http.Server, options?: {
    routes?: ExtractedRoute[];
    title?: string;
    version?: string;
    description?: string;
    servers?: string[];
    config?: SwaggerIntegrationConfig;
}): SwaggerIntegration;
/**
 * Export for use in FreeLang
 */
export declare const swagger: {
    enableUI: typeof SwaggerIntegration.enableUI;
    enableSwagger: typeof enableSwagger;
    createUI: typeof SwaggerUIServer.createServer;
    startServer: typeof SwaggerUIServer.startServer;
};
//# sourceMappingURL=integration.d.ts.map