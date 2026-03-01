/**
 * FreeLang Interpreter
 *
 * Executes FreeLang AST nodes and produces runtime values.
 * Assumes type checking has already passed (no type errors at runtime).
 */
import * as AST from '../parser/ast';
import { ModuleLoader } from '../modules/loader';
export declare class RuntimeError extends Error {
    line?: number | undefined;
    column?: number | undefined;
    constructor(message: string, line?: number | undefined, column?: number | undefined);
}
export declare class Interpreter {
    private env;
    private structDefinitions;
    private structMethods;
    private enumDefinitions;
    private moduleLoader;
    private currentFilePath?;
    private moduleEnvironments;
    constructor(moduleLoader?: ModuleLoader);
    /**
     * Set the current file path for module resolution
     */
    setCurrentFile(filePath: string): void;
    private registerBuiltins;
    interpret(program: AST.Program): void;
    private executeStatement;
    private executeLetStatement;
    private executeFunctionDeclaration;
    private executeStructDeclaration;
    private executeImplDeclaration;
    private executeIfStatement;
    private executeWhileStatement;
    private executeForStatement;
    private executeReturnStatement;
    private executeBlockStatement;
    private evaluateExpression;
    private evaluateBinaryExpression;
    private evaluateUnaryExpression;
    private evaluateCallExpression;
    private callFunction;
    private executeMethod;
    private executeStaticMethod;
    private evaluateStaticMethodExpression;
    private evaluateMatchExpression;
    private matchPattern;
    /**
     * Evaluate if expression (returns a value)
     */
    private evaluateIfExpression;
    private evaluateMemberExpression;
    private evaluateArrayLiteral;
    private evaluateTupleLiteral;
    private evaluateObjectLiteral;
    private evaluateRangeExpression;
    /**
     * Execute import statement
     *
     * 1. Load the imported module
     * 2. Execute module if not already executed
     * 3. Bind exported values to current scope
     */
    private executeImportStatement;
    /**
     * Execute export statement
     *
     * Just execute the inner declaration - export tracking is handled separately
     */
    private executeExportStatement;
    /**
     * Execute a module and return its exported values
     */
    private executeModule;
}
//# sourceMappingURL=interpreter.d.ts.map