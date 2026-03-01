/**
 * CLI Command: freelang swagger generate
 * Generates OpenAPI documentation from FreeLang source files
 */
/**
 * Options for generation
 */
export interface GenerateOptions {
    input: string;
    output?: string;
    format?: 'json' | 'yaml';
    title?: string;
    version?: string;
    description?: string;
    servers?: string[];
    verbose?: boolean;
}
/**
 * Swagger generator CLI command
 */
export declare class SwaggerGenerateCommand {
    /**
     * Run the generate command
     */
    static execute(options: GenerateOptions): Promise<void>;
    /**
     * Parse command-line arguments
     */
    static parseArgs(args: string[]): GenerateOptions;
    /**
     * Show help message
     */
    static showHelp(): void;
}
export default SwaggerGenerateCommand;
//# sourceMappingURL=generate.d.ts.map