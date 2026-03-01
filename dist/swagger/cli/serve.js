"use strict";
/**
 * CLI Command: freelang swagger serve
 * Starts Swagger UI server for interactive API testing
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
exports.SwaggerServeCommand = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const open_1 = require("../../utils/open");
const route_extractor_1 = require("../generator/route-extractor");
const server_1 = require("../ui/server");
const openapi_generator_1 = require("../generator/openapi-generator");
const lexer_1 = require("../../lexer/lexer");
const parser_1 = require("../../parser/parser");
/**
 * Swagger serve CLI command
 */
class SwaggerServeCommand {
    /**
     * Run the serve command
     */
    static async execute(options) {
        const { input, port = 3000, host = 'localhost', title = 'API', version = '1.0.0', description, servers = [], open: shouldOpen = true, verbose = false, } = options;
        console.log(`\n📚 Starting Swagger UI Server...`);
        console.log(`📂 Input: ${input}`);
        console.log(`🌐 Host: ${host}`);
        console.log(`⚙️  Port: ${port}`);
        // Read input file
        let sourceCode;
        try {
            const filePath = path.resolve(input);
            sourceCode = fs.readFileSync(filePath, 'utf-8');
            if (verbose) {
                console.log(`✓ Read ${filePath} (${sourceCode.length} bytes)`);
            }
        }
        catch (error) {
            console.error(`❌ Error reading file: ${error.message}`);
            process.exit(1);
        }
        // Parse the source code
        let routes;
        try {
            // Tokenize
            const lexer = new lexer_1.Lexer(sourceCode);
            const tokens = [];
            let token;
            while ((token = lexer.nextToken()).type !== 'EOF') {
                tokens.push(token);
            }
            tokens.push(token);
            if (verbose) {
                console.log(`✓ Lexed ${tokens.length} tokens`);
            }
            // Parse
            const parser = new parser_1.Parser(sourceCode);
            const program = parser.parse();
            if (verbose) {
                console.log(`✓ Parsed program`);
            }
            // Extract routes
            const extractor = new route_extractor_1.RouteExtractor();
            routes = extractor.extractFromProgram(program, input);
            if (verbose) {
                const summary = extractor.getSummary();
                console.log(`✓ Extracted ${summary.totalRoutes} routes`);
            }
        }
        catch (error) {
            console.error(`❌ Error parsing file: ${error.message}`);
            if (verbose) {
                console.error(error.stack);
            }
            process.exit(1);
        }
        // Generate OpenAPI document
        let openApiDoc;
        try {
            const generator = new openapi_generator_1.OpenAPIGenerator(title, version);
            if (description) {
                generator.setInfo(title, version, description);
            }
            // Add servers
            for (const serverUrl of servers) {
                generator.addServer(serverUrl);
            }
            openApiDoc = generator.generate(routes);
            if (verbose) {
                console.log(`✓ Generated OpenAPI document`);
            }
        }
        catch (error) {
            console.error(`❌ Error generating OpenAPI: ${error.message}`);
            if (verbose) {
                console.error(error.stack);
            }
            process.exit(1);
        }
        // Start Swagger UI server
        const server = await this.startServer(openApiDoc, port, host, { title });
        // Display URLs
        console.log(`\n✅ Swagger UI Server Started!`);
        console.log(`\n🌐 URLs:`);
        console.log(`   • Swagger UI: http://${host}:${port}/swagger`);
        console.log(`   • API Docs:   http://${host}:${port}/api-docs`);
        console.log(`\n💡 API Endpoints: ${routes.length} found`);
        if (verbose) {
            console.log(`\n📋 Routes:`);
            for (const route of routes) {
                console.log(`   ${route.method.padEnd(6)} ${route.path}`);
            }
        }
        // Open browser if requested
        if (shouldOpen) {
            console.log(`\n🚀 Opening browser...\n`);
            try {
                await (0, open_1.open)(`http://${host}:${port}/swagger`);
            }
            catch (error) {
                console.log(`   (Open manually: http://${host}:${port}/swagger)`);
            }
        }
        else {
            console.log(``);
        }
        return server;
    }
    /**
     * Start Swagger UI server
     */
    static startServer(openApiDoc, port, host, config) {
        return new Promise((resolve, reject) => {
            const server = server_1.SwaggerUIServer.createServer(openApiDoc, port, config);
            server.listen(port, host, () => {
                resolve(server);
            });
            server.on('error', reject);
        });
    }
    /**
     * Parse command-line arguments
     */
    static parseArgs(args) {
        const options = {
            input: 'main.free',
            port: 3000,
            host: 'localhost',
            open: true,
        };
        for (let i = 0; i < args.length; i++) {
            const arg = args[i];
            if (arg === '--input' || arg === '-i') {
                options.input = args[++i];
            }
            else if (arg === '--port' || arg === '-p') {
                options.port = parseInt(args[++i], 10);
            }
            else if (arg === '--host' || arg === '-h') {
                options.host = args[++i];
            }
            else if (arg === '--title' || arg === '-t') {
                options.title = args[++i];
            }
            else if (arg === '--version' || arg === '-v') {
                options.version = args[++i];
            }
            else if (arg === '--description' || arg === '-d') {
                options.description = args[++i];
            }
            else if (arg === '--server' || arg === '-s') {
                options.servers = options.servers || [];
                options.servers.push(args[++i]);
            }
            else if (arg === '--no-open') {
                options.open = false;
            }
            else if (arg === '--verbose') {
                options.verbose = true;
            }
            else if (!arg.startsWith('-')) {
                // Assume first non-flag argument is input file
                options.input = arg;
            }
        }
        return options;
    }
    /**
     * Show help message
     */
    static showHelp() {
        console.log(`
freelang swagger serve - Start interactive Swagger UI server

USAGE:
  freelang swagger serve <file> [OPTIONS]

ARGUMENTS:
  <file>                    Input FreeLang file

OPTIONS:
  -p, --port <port>         Server port (default: 3000)
  -h, --host <host>         Server host (default: localhost)
  -t, --title <title>       API title (default: "API")
  -v, --version <version>   API version (default: "1.0.0")
  -d, --description <desc>  API description
  -s, --server <url>        Add server URL (can be used multiple times)
  --no-open                 Don't open browser
  --verbose                 Verbose output

EXAMPLES:
  freelang swagger serve users.free
  freelang swagger serve users.free --port 8080
  freelang swagger serve users.free --no-open --verbose
  freelang swagger serve users.free --server http://localhost:8000 --server https://api.example.com

BROWSER:
  After starting, open http://localhost:3000/swagger in your browser
  The API documentation will be interactive and ready for testing
`);
    }
}
exports.SwaggerServeCommand = SwaggerServeCommand;
// Export for CLI
exports.default = SwaggerServeCommand;
//# sourceMappingURL=serve.js.map