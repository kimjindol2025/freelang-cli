/**
 * Route Extractor for OpenAPI Generation
 * Analyzes FreeLang AST to extract HTTP routes and their metadata
 */
import { Program } from '../../parser/ast';
/**
 * Extracted route information
 */
export interface ExtractedRoute {
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
    path: string;
    handler: string;
    pathParams: string[];
    description?: string;
    requestBody?: {
        type: string;
        description?: string;
    };
    responses?: Record<string, {
        type: string;
        description?: string;
    }>;
    tags?: string[];
}
/**
 * Route extractor class
 * Parses AST and extracts route definitions
 */
export declare class RouteExtractor {
    private routes;
    private currentFile;
    /**
     * Extract routes from a parsed program
     */
    extractFromProgram(program: Program, filename?: string): ExtractedRoute[];
    /**
     * Extract routes from a statement
     */
    private extractFromStatement;
    /**
     * Extract routes from a function (e.g., main())
     */
    private extractFromFunction;
    /**
     * Extract route call (e.g., server.get("/path", handler))
     */
    private extractRouteCall;
    /**
     * Parse route expression (method call on server object)
     */
    private parseRouteExpression;
    /**
     * Extract route from method arguments
     */
    private extractRoute;
    /**
     * Extract parameter names from path pattern
     */
    private extractPathParams;
    /**
     * Get all extracted routes
     */
    getRoutes(): ExtractedRoute[];
    /**
     * Get routes filtered by method
     */
    getRoutesByMethod(method: string): ExtractedRoute[];
    /**
     * Get routes filtered by path pattern
     */
    getRoutesByPath(pathPattern: string): ExtractedRoute[];
    /**
     * Get unique paths
     */
    getUniquePaths(): string[];
    /**
     * Get route summary statistics
     */
    getSummary(): {
        totalRoutes: number;
        byMethod: Record<string, number>;
        uniquePaths: number;
    };
}
//# sourceMappingURL=route-extractor.d.ts.map