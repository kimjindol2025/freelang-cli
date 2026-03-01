"use strict";
/**
 * Swagger UI Server
 * Hosts Swagger UI and serves OpenAPI documentation
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.SwaggerUIServer = void 0;
const http = __importStar(require("http"));
/**
 * Swagger UI Server
 * Hosts interactive API documentation
 */
class SwaggerUIServer {
    /**
     * Generate Swagger UI HTML
     */
    static generateHTML(config, apiDocsUrl = '/api-docs') {
        const title = config.title || 'API Documentation';
        const swaggerOptions = config.swaggerOptions || {};
        return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@3/swagger-ui.css">
  <link rel="icon" type="image/png" href="https://unpkg.com/swagger-ui-dist@3/favicon-32x32.png" sizes="32x32" />
  <link rel="icon" type="image/png" href="https://unpkg.com/swagger-ui-dist@3/favicon-16x16.png" sizes="16x16" />
  <style>
    html {
      box-sizing: border-box;
      overflow: -moz-scrollbars-vertical;
      overflow-y: scroll;
    }
    *,
    *:before,
    *:after {
      box-sizing: inherit;
    }
    body {
      margin: 0;
      padding: 0;
      font-family: sans-serif;
    }
    .swagger-ui {
      max-width: 100%;
    }
    .topbar {
      background-color: #fafafa;
      padding: 10px 0;
      border-bottom: 1px solid #ebebeb;
    }
    .info .title {
      font-size: 36px;
      margin: 0;
    }
    ${config.customCss || ''}
  </style>
</head>
<body>
  <div id="swagger-ui"></div>

  <script src="https://unpkg.com/swagger-ui-dist@3/swagger-ui-bundle.js"></script>
  <script src="https://unpkg.com/swagger-ui-dist@3/swagger-ui-standalone-preset.js"></script>
  <script>
    const ui = SwaggerUIBundle({
      url: "${apiDocsUrl}",
      dom_id: '#swagger-ui',
      deepLinking: true,
      presets: [
        SwaggerUIBundle.presets.apis,
        SwaggerUIStandalonePreset
      ],
      plugins: [
        SwaggerUIBundle.plugins.DownloadUrl
      ],
      layout: "BaseLayout",
      ...${JSON.stringify(swaggerOptions)}
    });

    window.onload = function() {
      window.ui = ui;
    }
    ${config.customJs || ''}
  </script>
</body>
</html>`;
    }
    /**
     * Create middleware for Swagger UI
     */
    static createMiddleware(openApiDoc, config = {}) {
        const swaggerHtml = this.generateHTML(config);
        const apiDocJson = JSON.stringify(openApiDoc);
        return (req, res) => {
            const url = req.url || '/';
            // Check for redirect: /swagger/ (with trailing slash)
            if (url === '/swagger/') {
                res.writeHead(301, {
                    'Location': '/swagger',
                });
                res.end();
            }
            else if (url === '/swagger') {
                // Serve Swagger UI
                res.writeHead(200, {
                    'Content-Type': 'text/html; charset=utf-8',
                    'Cache-Control': 'no-cache, no-store, must-revalidate',
                    'Pragma': 'no-cache',
                    'Expires': '0',
                });
                res.end(swaggerHtml);
            }
            else if (url === '/api-docs' || url === '/api-docs/') {
                // Serve OpenAPI JSON
                res.writeHead(200, {
                    'Content-Type': 'application/json; charset=utf-8',
                    'Access-Control-Allow-Origin': '*',
                    'Cache-Control': 'no-cache',
                });
                res.end(apiDocJson);
            }
            else if (url.startsWith('/swagger/')) {
                // Redirect /swagger/* to /swagger
                res.writeHead(301, {
                    'Location': '/swagger',
                });
                res.end();
            }
        };
    }
    /**
     * Create a standalone Swagger UI server
     */
    static createServer(openApiDoc, port = 3000, config = {}) {
        const middleware = this.createMiddleware(openApiDoc, config);
        const server = http.createServer((req, res) => {
            // Swagger UI routes
            if (req.url?.startsWith('/swagger') || req.url?.startsWith('/api-docs')) {
                middleware(req, res);
            }
            else {
                // Other routes - 404
                res.writeHead(404, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Not Found' }));
            }
        });
        return server;
    }
    /**
     * Start Swagger UI server
     */
    static async startServer(openApiDoc, port = 3000, config = {}) {
        const server = this.createServer(openApiDoc, port, config);
        return new Promise((resolve, reject) => {
            server.listen(port, () => {
                console.log(`\n🚀 Swagger UI Server Started`);
                console.log(`📍 URL: http://localhost:${port}/swagger`);
                console.log(`📄 API Docs: http://localhost:${port}/api-docs`);
                console.log(`\n💡 Tip: Open browser to http://localhost:${port}/swagger to test your API\n`);
                resolve(server);
            });
            server.on('error', reject);
        });
    }
}
exports.SwaggerUIServer = SwaggerUIServer;
//# sourceMappingURL=server.js.map