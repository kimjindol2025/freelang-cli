import * as AST from '../parser/ast';
import { Type } from './types';
import { ModuleLoader } from '../modules/loader';
/**
 * Type Error
 */
export declare class TypeError extends Error {
    line: number;
    column: number;
    constructor(message: string, line: number, column: number);
}
/**
 * Type Checker
 *
 * Implements FreeLang's three golden rules:
 * 1. No Any - Sound type system
 * 2. No Implicit Coercion - Explicit conversions only
 * 3. Immutable by Default - Mutability must be explicit
 */
export declare class TypeChecker {
    private env;
    private registry;
    private errors;
    private moduleLoader;
    private currentFilePath?;
    private structMethods;
    constructor(moduleLoader?: ModuleLoader);
    /**
     * Set the current file path for module resolution
     */
    setCurrentFile(filePath: string): void;
    /**
     * Register built-in functions
     */
    private registerBuiltins;
    /**
     * Check an entire program
     */
    checkProgram(program: AST.Program): void;
    /**
     * Register struct name for forward references
     */
    private registerStructName;
    /**
     * Register enum name for forward references
     */
    private registerEnumName;
    /**
     * Collect struct type definition
     */
    private collectStructType;
    /**
     * Collect enum type definition
     */
    private collectEnumType;
    /**
     * Collect type alias
     */
    private collectTypeAlias;
    /**
     * Collect impl methods (first pass - just register method signatures)
     */
    private collectImplMethods;
    /**
     * Check a statement
     */
    private checkStatement;
    /**
     * Check let/const statement
     *
     * Rule: Immutable by default (const), mutable requires 'mut'
     */
    private checkLetStatement;
    /**
     * Check block statement
     */
    private checkBlockStatement;
    /**
     * Check if statement
     */
    private checkIfStatement;
    /**
     * Check while statement
     */
    private checkWhileStatement;
    /**
     * Check for statement
     */
    private checkForStatement;
    /**
     * Check loop statement
     */
    private checkLoopStatement;
    /**
     * Check return statement
     */
    private checkReturnStatement;
    /**
     * Check function declaration
     */
    private checkFunctionDeclaration;
    /**
     * Check an expression and return its type
     */
    private checkExpression;
    /**
     * Check identifier
     */
    private checkIdentifier;
    /**
     * Check binary expression
     */
    private checkBinaryExpression;
    /**
     * Check unary expression
     */
    private checkUnaryExpression;
    /**
     * Check call expression
     */
    private checkCallExpression;
    /**
     * Check member expression
     */
    private checkMemberExpression;
    /**
     * Check static method expression (Type::method or Enum::Variant)
     */
    private checkStaticMethodExpression;
    /**
     * Check match expression
     */
    private checkMatchExpression;
    /**
     * Check if expression
     */
    private checkIfExpression;
    /**
     * Get the type of a branch (block or expression), inferring from last statement
     */
    private checkBranchType;
    /**
     * Check lambda expression: |x| expr or (x) => expr
     */
    private checkLambdaExpression;
    /**
     * Check array literal
     */
    private checkArrayLiteral;
    /**
     * Check tuple literal
     */
    private checkTupleLiteral;
    /**
     * Check range expression
     */
    private checkRangeExpression;
    /**
     * Check object literal
     *
     * Try to match against a known struct type
     */
    private checkObjectLiteral;
    /**
     * Check if field types match a struct type
     */
    private matchesStruct;
    /**
     * Resolve type annotation to Type
     */
    private resolveTypeAnnotation;
    /**
     * Get all type errors
     */
    getErrors(): TypeError[];
    /**
     * Check AST program and return the checked program
     */
    check(program: AST.Program): AST.Program;
    /**
     * Check import statement
     *
     * 1. Load the imported module
     * 2. Verify each imported symbol exists in the module's exports
     * 3. Bind imported symbols to local scope with their types
     */
    private checkImportStatement;
    /**
     * Process impl blocks for an imported struct
     */
    private processImplBlocksForStruct;
    /**
     * Check export statement
     *
     * Just type check the inner declaration
     */
    private checkExportStatement;
    /**
     * Check impl declaration
     *
     * Register methods for the struct and type check each method
     */
    private checkImplDeclaration;
    /**
     * Get method type for a struct
     */
    getMethodType(structName: string, methodName: string): Type | undefined;
    /**
     * Get the type of an exported symbol
     */
    private getExportType;
}
//# sourceMappingURL=typechecker.d.ts.map