"use strict";
/**
 * Swagger UI Runtime Integration
 * Integrates Swagger UI with HTTP server at runtime
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.swagger = exports.SwaggerIntegration = void 0;
exports.enableSwagger = enableSwagger;
const server_1 = require("../ui/server");
const openapi_generator_1 = require("../generator/openapi-generator");
/**
 * Runtime Swagger Integration
 * Attach Swagger UI to existing HTTP server
 */
class SwaggerIntegration {
    constructor(server, openApiDoc, config = {}) {
        this.server = server;
        this.enabled = true;
        this.openApiDoc = openApiDoc;
        this.enabled = config.enabled !== false;
        const swaggerPath = config.path || '/swagger';
        const apiDocsPath = config.apiDocsPath || '/api-docs';
        // Create Swagger UI middleware
        this.swaggerUiMiddleware = server_1.SwaggerUIServer.createMiddleware(this.openApiDoc, config);
        // Store original request listener
        this.originalRequestListener = this.server.listeners('request')[0];
        // Replace with wrapped listener
        this.server.removeAllListeners('request');
        this.server.on('request', (req, res) => {
            if (!this.enabled) {
                this.originalRequestListener(req, res);
                return;
            }
            const url = req.url || '/';
            // Intercept Swagger routes
            if (url.startsWith(swaggerPath) || url.startsWith(apiDocsPath)) {
                this.swaggerUiMiddleware(req, res);
            }
            else {
                // Pass to original handler
                this.originalRequestListener(req, res);
            }
        });
    }
    /**
     * Enable Swagger UI
     */
    enable() {
        this.enabled = true;
        console.log('✅ Swagger UI enabled');
    }
    /**
     * Disable Swagger UI
     */
    disable() {
        this.enabled = false;
        console.log('❌ Swagger UI disabled');
    }
    /**
     * Check if Swagger UI is enabled
     */
    isEnabled() {
        return this.enabled;
    }
    /**
     * Update OpenAPI document
     */
    updateDocument(openApiDoc) {
        this.openApiDoc = openApiDoc;
    }
    /**
     * Static method: Enable Swagger on server
     */
    static enableUI(server, openApiDoc, config = {}) {
        return new SwaggerIntegration(server, openApiDoc, config);
    }
    /**
     * Static method: Create Swagger config from routes
     */
    static createConfigFromRoutes(routes, apiTitle = 'API', apiVersion = '1.0.0') {
        const generator = new openapi_generator_1.OpenAPIGenerator(apiTitle, apiVersion);
        return generator.generate(routes);
    }
}
exports.SwaggerIntegration = SwaggerIntegration;
/**
 * Simple function to add Swagger UI to server
 */
function enableSwagger(server, options = {}) {
    const { routes = [], title = 'API', version = '1.0.0', description, servers = [], config = {}, } = options;
    // Generate OpenAPI document
    const generator = new openapi_generator_1.OpenAPIGenerator(title, version);
    if (description) {
        generator.setInfo(title, version, description);
    }
    for (const serverUrl of servers) {
        generator.addServer(serverUrl);
    }
    const openApiDoc = generator.generate(routes);
    // Enable Swagger UI
    return SwaggerIntegration.enableUI(server, openApiDoc, config);
}
/**
 * Export for use in FreeLang
 */
exports.swagger = {
    enableUI: SwaggerIntegration.enableUI,
    enableSwagger,
    createUI: server_1.SwaggerUIServer.createServer,
    startServer: server_1.SwaggerUIServer.startServer,
};
//# sourceMappingURL=integration.js.map