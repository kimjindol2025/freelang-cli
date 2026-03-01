/**
 * FreeLang Module Loader
 *
 * Handles loading, caching, and managing module dependencies.
 * Detects circular dependencies and provides export resolution.
 */
import * as AST from '../parser/ast';
/**
 * Information about an exported symbol
 */
export interface ExportInfo {
    kind: 'function' | 'struct' | 'enum' | 'type' | 'variable';
    name: string;
    declaration: AST.Statement;
}
/**
 * Loaded module information
 */
export interface ModuleInfo {
    path: string;
    ast: AST.Program;
    exports: Map<string, ExportInfo>;
    status: 'loading' | 'loaded';
}
/**
 * Module Loader
 *
 * Responsible for:
 * - Loading modules from file system
 * - Caching loaded modules
 * - Detecting circular dependencies
 * - Collecting exports from modules
 */
export declare class ModuleLoader {
    private cache;
    private loadingStack;
    constructor();
    /**
     * Load a module from a path
     *
     * @param modulePath - The path to the module (can be relative)
     * @param fromPath - The path of the module that is importing (for relative resolution)
     * @returns The loaded module info
     */
    load(modulePath: string, fromPath?: string): ModuleInfo;
    /**
     * Resolve a module path to an absolute path
     */
    private resolvePath;
    /**
     * Load all dependencies (imports) in an AST
     */
    private loadDependencies;
    /**
     * Collect all exports from an AST
     *
     * Collects all top-level declarations as exports (similar to Python/ES modules).
     * This includes functions, structs, enums, type aliases, and variables.
     * Explicit `export` statements are also supported.
     */
    private collectExports;
    /**
     * Extract export info from a declaration
     */
    private getExportInfoFromDecl;
    /**
     * Get exports of a loaded module
     *
     * @param absolutePath - Absolute path of the module
     * @returns Map of export name to export info
     */
    getExports(absolutePath: string): Map<string, ExportInfo>;
    /**
     * Get a loaded module by path
     */
    getModule(absolutePath: string): ModuleInfo | undefined;
    /**
     * Resolve a module path and get its absolute path
     */
    resolveModulePath(modulePath: string, fromPath?: string): string;
    /**
     * Check if a module is loaded
     */
    isLoaded(absolutePath: string): boolean;
    /**
     * Clear the module cache
     */
    clearCache(): void;
}
//# sourceMappingURL=loader.d.ts.map