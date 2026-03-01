"use strict";
/**
 * Route Extractor for OpenAPI Generation
 * Analyzes FreeLang AST to extract HTTP routes and their metadata
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.RouteExtractor = void 0;
/**
 * Route extractor class
 * Parses AST and extracts route definitions
 */
class RouteExtractor {
    constructor() {
        this.routes = [];
        this.currentFile = '';
    }
    /**
     * Extract routes from a parsed program
     */
    extractFromProgram(program, filename = 'main.free') {
        this.routes = [];
        this.currentFile = filename;
        if (!program.statements) {
            return [];
        }
        for (const statement of program.statements) {
            this.extractFromStatement(statement);
        }
        return this.routes;
    }
    /**
     * Extract routes from a statement
     */
    extractFromStatement(stmt) {
        if (!stmt || typeof stmt !== 'object') {
            return;
        }
        // Look for function declarations with route calls
        if (stmt.stmtKind === 'FunctionDeclaration') {
            this.extractFromFunction(stmt);
        }
    }
    /**
     * Extract routes from a function (e.g., main())
     */
    extractFromFunction(func) {
        if (!func.body || !func.body.statements) {
            return;
        }
        for (const stmt of func.body.statements) {
            this.extractRouteCall(stmt);
        }
    }
    /**
     * Extract route call (e.g., server.get("/path", handler))
     */
    extractRouteCall(stmt) {
        if (!stmt || typeof stmt !== 'object') {
            return;
        }
        // Look for expression statements containing method calls
        if (stmt.kind === 'ExpressionStatement' && stmt.expression) {
            this.parseRouteExpression(stmt.expression);
        }
        // Also look in blocks (if, loops, etc.)
        if (stmt.body && stmt.body.statements) {
            for (const nested of stmt.body.statements) {
                this.extractRouteCall(nested);
            }
        }
    }
    /**
     * Parse route expression (method call on server object)
     */
    parseRouteExpression(expr) {
        if (!expr || typeof expr !== 'object') {
            return;
        }
        // Check for method call: server.get(), server.post(), etc.
        if (expr.kind === 'CallExpression' && expr.callee) {
            const callee = expr.callee;
            // Pattern: server.METHOD(path, handler)
            if (callee.kind === 'MemberExpression' &&
                callee.object &&
                callee.property) {
                const methodName = callee.property.name || callee.property.value;
                const method = methodName?.toUpperCase();
                if (['GET', 'POST', 'PUT', 'DELETE', 'PATCH'].includes(method) &&
                    expr.arguments &&
                    expr.arguments.length >= 2) {
                    this.extractRoute(method, expr.arguments);
                }
            }
        }
    }
    /**
     * Extract route from method arguments
     */
    extractRoute(method, args) {
        const pathArg = args[0];
        const handlerArg = args[1];
        if (!pathArg) {
            return;
        }
        // Extract path (should be a string literal)
        let path = '';
        if (pathArg.kind === 'StringLiteral') {
            path = pathArg.value;
        }
        else if (typeof pathArg === 'string') {
            path = pathArg;
        }
        else {
            return; // Can't extract non-literal paths
        }
        // Extract path parameters
        const pathParams = this.extractPathParams(path);
        // Try to extract handler name
        let handlerName = '';
        if (handlerArg.kind === 'Identifier') {
            handlerName = handlerArg.name || '';
        }
        else if (handlerArg.kind === 'LambdaExpression') {
            handlerName = '<lambda>';
        }
        // Create route entry
        const route = {
            method: method,
            path,
            handler: handlerName,
            pathParams,
        };
        this.routes.push(route);
    }
    /**
     * Extract parameter names from path pattern
     */
    extractPathParams(path) {
        const params = [];
        const regex = /:([a-zA-Z_][a-zA-Z0-9_]*)/g;
        let match;
        while ((match = regex.exec(path)) !== null) {
            params.push(match[1]);
        }
        return params;
    }
    /**
     * Get all extracted routes
     */
    getRoutes() {
        return this.routes;
    }
    /**
     * Get routes filtered by method
     */
    getRoutesByMethod(method) {
        return this.routes.filter((r) => r.method === method);
    }
    /**
     * Get routes filtered by path pattern
     */
    getRoutesByPath(pathPattern) {
        const regex = new RegExp(pathPattern);
        return this.routes.filter((r) => regex.test(r.path));
    }
    /**
     * Get unique paths
     */
    getUniquePaths() {
        const paths = new Set(this.routes.map((r) => r.path));
        return Array.from(paths).sort();
    }
    /**
     * Get route summary statistics
     */
    getSummary() {
        const byMethod = {
            GET: 0,
            POST: 0,
            PUT: 0,
            DELETE: 0,
            PATCH: 0,
        };
        for (const route of this.routes) {
            byMethod[route.method]++;
        }
        return {
            totalRoutes: this.routes.length,
            byMethod,
            uniquePaths: new Set(this.routes.map((r) => r.path)).size,
        };
    }
}
exports.RouteExtractor = RouteExtractor;
//# sourceMappingURL=route-extractor.js.map