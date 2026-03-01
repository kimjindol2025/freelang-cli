/**
 * CLI Command: freelang swagger serve
 * Starts Swagger UI server for interactive API testing
 */
import * as http from 'http';
/**
 * Options for serve command
 */
export interface ServeOptions {
    input: string;
    port?: number;
    host?: string;
    title?: string;
    version?: string;
    description?: string;
    servers?: string[];
    open?: boolean;
    verbose?: boolean;
}
/**
 * Swagger serve CLI command
 */
export declare class SwaggerServeCommand {
    /**
     * Run the serve command
     */
    static execute(options: ServeOptions): Promise<http.Server>;
    /**
     * Start Swagger UI server
     */
    private static startServer;
    /**
     * Parse command-line arguments
     */
    static parseArgs(args: string[]): ServeOptions;
    /**
     * Show help message
     */
    static showHelp(): void;
}
export default SwaggerServeCommand;
//# sourceMappingURL=serve.d.ts.map