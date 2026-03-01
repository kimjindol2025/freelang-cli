"use strict";
/**
 * FreeLang Module Loader
 *
 * Handles loading, caching, and managing module dependencies.
 * Detects circular dependencies and provides export resolution.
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
exports.ModuleLoader = void 0;
const path = __importStar(require("path"));
const parser_1 = require("../parser/parser");
const fsExtra = __importStar(require("../utils/fs-extra"));
/**
 * Module Loader
 *
 * Responsible for:
 * - Loading modules from file system
 * - Caching loaded modules
 * - Detecting circular dependencies
 * - Collecting exports from modules
 */
class ModuleLoader {
    constructor() {
        this.cache = new Map();
        this.loadingStack = [];
    }
    /**
     * Load a module from a path
     *
     * @param modulePath - The path to the module (can be relative)
     * @param fromPath - The path of the module that is importing (for relative resolution)
     * @returns The loaded module info
     */
    load(modulePath, fromPath) {
        // Resolve to absolute path
        const absolutePath = this.resolvePath(modulePath, fromPath);
        // Check cache
        const cached = this.cache.get(absolutePath);
        if (cached) {
            if (cached.status === 'loading') {
                // Circular dependency detected
                const cycle = [...this.loadingStack, absolutePath].join(' -> ');
                throw new Error(`Circular dependency detected: ${cycle}`);
            }
            return cached;
        }
        // Check if file exists
        if (!fsExtra.existsSync(absolutePath)) {
            throw new Error(`Module not found: ${absolutePath}`);
        }
        // Create module info with 'loading' status
        const moduleInfo = {
            path: absolutePath,
            ast: { kind: 'Program', statements: [], line: 1, column: 1 },
            exports: new Map(),
            status: 'loading'
        };
        // Add to cache and loading stack
        this.cache.set(absolutePath, moduleInfo);
        this.loadingStack.push(absolutePath);
        try {
            // Read and parse the file
            const code = fsExtra.readFileSync(absolutePath, 'utf-8');
            const parser = new parser_1.Parser(code);
            const ast = parser.parse();
            moduleInfo.ast = ast;
            // Recursively load dependencies
            this.loadDependencies(ast, absolutePath);
            // Collect exports
            this.collectExports(ast, moduleInfo);
            // Mark as loaded
            moduleInfo.status = 'loaded';
            return moduleInfo;
        }
        finally {
            // Remove from loading stack
            this.loadingStack.pop();
        }
    }
    /**
     * Resolve a module path to an absolute path
     */
    resolvePath(modulePath, fromPath) {
        // If it's already absolute, return it
        if (path.isAbsolute(modulePath)) {
            return modulePath;
        }
        // If it's a relative path starting with ./ or ../
        if (modulePath.startsWith('./') || modulePath.startsWith('../')) {
            if (!fromPath) {
                // Use current working directory
                return path.resolve(process.cwd(), modulePath);
            }
            // Resolve relative to the importing file's directory
            const fromDir = path.dirname(fromPath);
            return path.resolve(fromDir, modulePath);
        }
        // For non-relative paths, treat as relative to CWD
        return path.resolve(process.cwd(), modulePath);
    }
    /**
     * Load all dependencies (imports) in an AST
     */
    loadDependencies(ast, fromPath) {
        for (const stmt of ast.statements) {
            if (stmt.stmtKind === 'ImportStatement') {
                const importStmt = stmt;
                // Load the imported module
                this.load(importStmt.module, fromPath);
            }
        }
    }
    /**
     * Collect all exports from an AST
     *
     * Collects all top-level declarations as exports (similar to Python/ES modules).
     * This includes functions, structs, enums, type aliases, and variables.
     * Explicit `export` statements are also supported.
     */
    collectExports(ast, moduleInfo) {
        for (const stmt of ast.statements) {
            let exportInfo = null;
            // Handle explicit export statements
            if (stmt.stmtKind === 'ExportStatement') {
                const exportStmt = stmt;
                exportInfo = this.getExportInfoFromDecl(exportStmt.declaration);
            }
            // Also export top-level declarations directly
            else {
                exportInfo = this.getExportInfoFromDecl(stmt);
            }
            if (exportInfo) {
                moduleInfo.exports.set(exportInfo.name, exportInfo);
            }
        }
    }
    /**
     * Extract export info from a declaration
     */
    getExportInfoFromDecl(decl) {
        switch (decl.stmtKind) {
            case 'FunctionDeclaration': {
                const funcDecl = decl;
                return {
                    kind: 'function',
                    name: funcDecl.name,
                    declaration: decl
                };
            }
            case 'StructDeclaration': {
                const structDecl = decl;
                return {
                    kind: 'struct',
                    name: structDecl.name,
                    declaration: decl
                };
            }
            case 'EnumDeclaration': {
                const enumDecl = decl;
                return {
                    kind: 'enum',
                    name: enumDecl.name,
                    declaration: decl
                };
            }
            case 'TypeDeclaration': {
                const typeDecl = decl;
                return {
                    kind: 'type',
                    name: typeDecl.name,
                    declaration: decl
                };
            }
            case 'LetStatement': {
                const letStmt = decl;
                return {
                    kind: 'variable',
                    name: letStmt.name,
                    declaration: decl
                };
            }
            default:
                return null;
        }
    }
    /**
     * Get exports of a loaded module
     *
     * @param absolutePath - Absolute path of the module
     * @returns Map of export name to export info
     */
    getExports(absolutePath) {
        const moduleInfo = this.cache.get(absolutePath);
        if (!moduleInfo) {
            throw new Error(`Module not loaded: ${absolutePath}`);
        }
        return moduleInfo.exports;
    }
    /**
     * Get a loaded module by path
     */
    getModule(absolutePath) {
        return this.cache.get(absolutePath);
    }
    /**
     * Resolve a module path and get its absolute path
     */
    resolveModulePath(modulePath, fromPath) {
        return this.resolvePath(modulePath, fromPath);
    }
    /**
     * Check if a module is loaded
     */
    isLoaded(absolutePath) {
        const module = this.cache.get(absolutePath);
        return module !== undefined && module.status === 'loaded';
    }
    /**
     * Clear the module cache
     */
    clearCache() {
        this.cache.clear();
        this.loadingStack = [];
    }
}
exports.ModuleLoader = ModuleLoader;
//# sourceMappingURL=loader.js.map