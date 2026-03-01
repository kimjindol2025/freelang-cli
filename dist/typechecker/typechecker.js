"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TypeChecker = exports.TypeError = void 0;
const types_1 = require("./types");
const environment_1 = require("./environment");
const loader_1 = require("../modules/loader");
/**
 * Type Error
 */
class TypeError extends Error {
    constructor(message, line, column) {
        super(`Type error at line ${line}, column ${column}: ${message}`);
        this.line = line;
        this.column = column;
        this.name = 'TypeError';
    }
}
exports.TypeError = TypeError;
/**
 * Type Checker
 *
 * Implements FreeLang's three golden rules:
 * 1. No Any - Sound type system
 * 2. No Implicit Coercion - Explicit conversions only
 * 3. Immutable by Default - Mutability must be explicit
 */
class TypeChecker {
    constructor(moduleLoader) {
        this.env = new environment_1.TypeEnvironment();
        this.registry = new environment_1.GlobalTypeRegistry();
        this.errors = [];
        this.moduleLoader = moduleLoader || new loader_1.ModuleLoader();
        this.structMethods = new Map();
        // Register built-in functions
        this.registerBuiltins();
    }
    /**
     * Set the current file path for module resolution
     */
    setCurrentFile(filePath) {
        this.currentFilePath = filePath;
    }
    /**
     * Register built-in functions
     */
    registerBuiltins() {
        // print(str: string) -> void
        this.env.define('print', (0, types_1.functionType)([(0, types_1.primitiveType)('string')], (0, types_1.primitiveType)('void')), false);
        // println(...args) -> void - accepts any types (special handling in checkCallExpression)
        this.env.define('println', (0, types_1.functionType)([], (0, types_1.primitiveType)('void')), false);
        // len(value: string | array) -> number - handled specially
        this.env.define('len', (0, types_1.functionType)([(0, types_1.primitiveType)('string')], (0, types_1.primitiveType)('number')), false);
        // char_at(str: string, index: number) -> char
        this.env.define('char_at', (0, types_1.functionType)([(0, types_1.primitiveType)('string'), (0, types_1.primitiveType)('number')], (0, types_1.primitiveType)('char')), false);
        // to_string(value: any) -> string - accepts any type
        this.env.define('to_string', (0, types_1.functionType)([(0, types_1.primitiveType)('number')], (0, types_1.primitiveType)('string')), false);
        // push(array: T[], element: T) -> void
        this.env.define('push', (0, types_1.functionType)([(0, types_1.arrayType)((0, types_1.primitiveType)('number')), (0, types_1.primitiveType)('number')], (0, types_1.primitiveType)('void')), false);
        // pop(array: T[]) -> T
        this.env.define('pop', (0, types_1.functionType)([(0, types_1.arrayType)((0, types_1.primitiveType)('number'))], (0, types_1.primitiveType)('number')), false);
        // exit(code: number) -> void
        this.env.define('exit', (0, types_1.functionType)([(0, types_1.primitiveType)('number')], (0, types_1.primitiveType)('void')), false);
        // starts_with(str: string, prefix: string) -> bool
        this.env.define('starts_with', (0, types_1.functionType)([(0, types_1.primitiveType)('string'), (0, types_1.primitiveType)('string')], (0, types_1.primitiveType)('bool')), false);
        // ends_with(str: string, suffix: string) -> bool
        this.env.define('ends_with', (0, types_1.functionType)([(0, types_1.primitiveType)('string'), (0, types_1.primitiveType)('string')], (0, types_1.primitiveType)('bool')), false);
        // read_file(path: string) -> string
        this.env.define('read_file', (0, types_1.functionType)([(0, types_1.primitiveType)('string')], (0, types_1.primitiveType)('string')), false);
        // write_file(path: string, content: string) -> void
        this.env.define('write_file', (0, types_1.functionType)([(0, types_1.primitiveType)('string'), (0, types_1.primitiveType)('string')], (0, types_1.primitiveType)('void')), false);
        // file_exists(path: string) -> bool
        this.env.define('file_exists', (0, types_1.functionType)([(0, types_1.primitiveType)('string')], (0, types_1.primitiveType)('bool')), false);
        // get_args() -> string[] (special handling)
        this.env.define('get_args', (0, types_1.functionType)([], (0, types_1.arrayType)((0, types_1.primitiveType)('string'))), false);
        // read_line() -> string
        this.env.define('read_line', (0, types_1.functionType)([], (0, types_1.primitiveType)('string')), false);
        // clear_screen() -> void
        this.env.define('clear_screen', (0, types_1.functionType)([], (0, types_1.primitiveType)('void')), false);
        // type_of(value: any) -> string (special handling)
        this.env.define('type_of', (0, types_1.functionType)([(0, types_1.primitiveType)('number')], (0, types_1.primitiveType)('string')), false);
        // panic(message: string) -> void
        this.env.define('panic', (0, types_1.functionType)([(0, types_1.primitiveType)('string')], (0, types_1.primitiveType)('void')), false);
        // assert(condition: bool, message: string) -> void
        this.env.define('assert', (0, types_1.functionType)([(0, types_1.primitiveType)('bool'), (0, types_1.primitiveType)('string')], (0, types_1.primitiveType)('void')), false);
        // floor(n: number) -> number
        this.env.define('floor', (0, types_1.functionType)([(0, types_1.primitiveType)('number')], (0, types_1.primitiveType)('number')), false);
        // ceil(n: number) -> number
        this.env.define('ceil', (0, types_1.functionType)([(0, types_1.primitiveType)('number')], (0, types_1.primitiveType)('number')), false);
        // abs(n: number) -> number
        this.env.define('abs', (0, types_1.functionType)([(0, types_1.primitiveType)('number')], (0, types_1.primitiveType)('number')), false);
        // min(a: number, b: number) -> number
        this.env.define('min', (0, types_1.functionType)([(0, types_1.primitiveType)('number'), (0, types_1.primitiveType)('number')], (0, types_1.primitiveType)('number')), false);
        // max(a: number, b: number) -> number
        this.env.define('max', (0, types_1.functionType)([(0, types_1.primitiveType)('number'), (0, types_1.primitiveType)('number')], (0, types_1.primitiveType)('number')), false);
        // Option/Result constructors (special handling for generic types)
        // Some(value: T) -> Option<T>
        this.env.define('Some', (0, types_1.functionType)([(0, types_1.primitiveType)('number')], (0, types_1.primitiveType)('number')), false);
        // None() -> Option<T>
        this.env.define('None', (0, types_1.functionType)([], (0, types_1.primitiveType)('number')), false);
        // Ok(value: T) -> Result<T, E>
        this.env.define('Ok', (0, types_1.functionType)([(0, types_1.primitiveType)('number')], (0, types_1.primitiveType)('number')), false);
        // Err(error: E) -> Result<T, E>
        this.env.define('Err', (0, types_1.functionType)([(0, types_1.primitiveType)('string')], (0, types_1.primitiveType)('string')), false);
        // is_some(option) -> bool
        this.env.define('is_some', (0, types_1.functionType)([(0, types_1.primitiveType)('number')], (0, types_1.primitiveType)('bool')), false);
        // is_none(option) -> bool
        this.env.define('is_none', (0, types_1.functionType)([(0, types_1.primitiveType)('number')], (0, types_1.primitiveType)('bool')), false);
        // is_ok(result) -> bool
        this.env.define('is_ok', (0, types_1.functionType)([(0, types_1.primitiveType)('number')], (0, types_1.primitiveType)('bool')), false);
        // is_err(result) -> bool
        this.env.define('is_err', (0, types_1.functionType)([(0, types_1.primitiveType)('number')], (0, types_1.primitiveType)('bool')), false);
        // unwrap(option_or_result) -> T
        this.env.define('unwrap', (0, types_1.functionType)([(0, types_1.primitiveType)('number')], (0, types_1.primitiveType)('number')), false);
        // unwrap_or(option, default) -> T
        this.env.define('unwrap_or', (0, types_1.functionType)([(0, types_1.primitiveType)('number'), (0, types_1.primitiveType)('number')], (0, types_1.primitiveType)('number')), false);
        // unwrap_err(result) -> E
        this.env.define('unwrap_err', (0, types_1.functionType)([(0, types_1.primitiveType)('number')], (0, types_1.primitiveType)('string')), false);
        // map_option(option, fn) -> Option<U> (special handling)
        this.env.define('map_option', (0, types_1.functionType)([(0, types_1.primitiveType)('number'), (0, types_1.primitiveType)('number')], (0, types_1.primitiveType)('number')), false);
        // map_result(result, fn) -> Result<U, E> (special handling)
        this.env.define('map_result', (0, types_1.functionType)([(0, types_1.primitiveType)('number'), (0, types_1.primitiveType)('number')], (0, types_1.primitiveType)('number')), false);
    }
    /**
     * Check an entire program
     */
    checkProgram(program) {
        // Pre-pass: process imports first to register types from imported modules
        for (const stmt of program.statements) {
            if (stmt.stmtKind === 'ImportStatement') {
                try {
                    this.checkImportStatement(stmt);
                }
                catch (error) {
                    if (error instanceof TypeError) {
                        this.errors.push(error);
                    }
                    else {
                        throw error;
                    }
                }
            }
        }
        // First pass Phase A: Register type names (for forward references)
        for (const stmt of program.statements) {
            if (stmt.stmtKind === 'StructDeclaration') {
                this.registerStructName(stmt);
            }
            else if (stmt.stmtKind === 'EnumDeclaration') {
                this.registerEnumName(stmt);
            }
        }
        // First pass Phase B: Resolve type definitions (now all names are registered)
        for (const stmt of program.statements) {
            if (stmt.stmtKind === 'StructDeclaration') {
                this.collectStructType(stmt);
            }
            else if (stmt.stmtKind === 'EnumDeclaration') {
                this.collectEnumType(stmt);
            }
            else if (stmt.stmtKind === 'TypeDeclaration') {
                this.collectTypeAlias(stmt);
            }
        }
        // Second pass: collect impl methods (after structs are defined)
        for (const stmt of program.statements) {
            if (stmt.stmtKind === 'ImplDeclaration') {
                this.collectImplMethods(stmt);
            }
        }
        // Third pass: check statements (skip imports as they were already processed)
        for (const stmt of program.statements) {
            if (stmt.stmtKind === 'ImportStatement')
                continue; // Already processed
            try {
                this.checkStatement(stmt);
            }
            catch (error) {
                if (error instanceof TypeError) {
                    this.errors.push(error);
                }
                else {
                    throw error;
                }
            }
        }
        // Report all errors
        if (this.errors.length > 0) {
            const messages = this.errors.map(e => e.message).join('\n');
            throw new Error(`Type checking failed with ${this.errors.length} error(s):\n${messages}`);
        }
    }
    /**
     * Register struct name for forward references
     */
    registerStructName(stmt) {
        // Register placeholder struct type to allow forward/self references
        const placeholderType = {
            kind: 'StructType',
            name: stmt.name,
            fields: new Map()
        };
        this.registry.defineStruct(stmt.name, placeholderType);
    }
    /**
     * Register enum name for forward references
     */
    registerEnumName(stmt) {
        // Register placeholder enum type
        const placeholderType = {
            kind: 'EnumType',
            name: stmt.name,
            variants: new Map()
        };
        this.registry.defineEnum(stmt.name, placeholderType);
    }
    /**
     * Collect struct type definition
     */
    collectStructType(stmt) {
        const fields = new Map();
        for (const field of stmt.fields) {
            const fieldType = this.resolveTypeAnnotation(field.type);
            fields.set(field.name, { type: fieldType, mutable: field.isPublic });
        }
        const structType = {
            kind: 'StructType',
            name: stmt.name,
            fields
        };
        // Update the registered type with actual fields
        this.registry.updateStruct(stmt.name, structType);
    }
    /**
     * Collect enum type definition
     */
    collectEnumType(stmt) {
        const variants = new Map();
        for (const variant of stmt.variants) {
            if (variant.value) {
                const valueType = this.checkExpression(variant.value);
                variants.set(variant.name, valueType);
            }
            else {
                variants.set(variant.name, undefined);
            }
        }
        const enumType = {
            kind: 'EnumType',
            name: stmt.name,
            variants
        };
        this.registry.updateEnum(stmt.name, enumType);
    }
    /**
     * Collect type alias
     */
    collectTypeAlias(stmt) {
        const aliasType = this.resolveTypeAnnotation(stmt.type);
        this.registry.defineTypeAlias(stmt.name, aliasType);
    }
    /**
     * Collect impl methods (first pass - just register method signatures)
     */
    collectImplMethods(stmt) {
        const structType = this.registry.lookup(stmt.structName);
        if (!structType || structType.kind !== 'StructType') {
            this.errors.push(new TypeError(`Cannot implement methods for unknown type '${stmt.structName}'`, stmt.line, stmt.column));
            return;
        }
        // Get or create method map for this struct
        if (!this.structMethods.has(stmt.structName)) {
            this.structMethods.set(stmt.structName, new Map());
        }
        const methods = this.structMethods.get(stmt.structName);
        // Register each method signature
        for (const method of stmt.methods) {
            const paramTypes = method.params.map(param => {
                if (!param.type) {
                    this.errors.push(new TypeError(`Parameter '${param.name}' must have a type annotation`, method.line, method.column));
                    return (0, types_1.primitiveType)('void');
                }
                return this.resolveTypeAnnotation(param.type);
            });
            const returnType = method.returnType
                ? this.resolveTypeAnnotation(method.returnType)
                : (0, types_1.primitiveType)('void');
            const methodType = (0, types_1.functionType)(paramTypes, returnType);
            methods.set(method.name, methodType);
        }
    }
    /**
     * Check a statement
     */
    checkStatement(stmt) {
        switch (stmt.stmtKind) {
            case 'LetStatement':
                this.checkLetStatement(stmt);
                break;
            case 'ExpressionStatement':
                this.checkExpression(stmt.expression);
                break;
            case 'BlockStatement':
                this.checkBlockStatement(stmt);
                break;
            case 'IfStatement':
                this.checkIfStatement(stmt);
                break;
            case 'WhileStatement':
                this.checkWhileStatement(stmt);
                break;
            case 'ForStatement':
                this.checkForStatement(stmt);
                break;
            case 'LoopStatement':
                this.checkLoopStatement(stmt);
                break;
            case 'ReturnStatement':
                this.checkReturnStatement(stmt);
                break;
            case 'FunctionDeclaration':
                this.checkFunctionDeclaration(stmt);
                break;
            case 'BreakStatement':
            case 'ContinueStatement':
                // No type checking needed
                break;
            case 'ImportStatement':
                this.checkImportStatement(stmt);
                break;
            case 'ExportStatement':
                this.checkExportStatement(stmt);
                break;
            case 'ImplDeclaration':
                this.checkImplDeclaration(stmt);
                break;
            default:
                // Skip struct, enum, type declarations (already handled in first pass)
                break;
        }
    }
    /**
     * Check let/const statement
     *
     * Rule: Immutable by default (const), mutable requires 'mut'
     */
    checkLetStatement(stmt) {
        let varType;
        if (stmt.typeAnnotation) {
            // Explicit type annotation
            varType = this.resolveTypeAnnotation(stmt.typeAnnotation);
            if (stmt.initializer) {
                // Special case: empty array with explicit type annotation is allowed
                const isEmptyArray = stmt.initializer.exprKind === 'ArrayLiteral' &&
                    stmt.initializer.elements.length === 0;
                if (!isEmptyArray) {
                    // Check initializer matches declared type
                    const initType = this.checkExpression(stmt.initializer);
                    // Rule: No Implicit Coercion
                    if (!(0, types_1.isAssignable)(initType, varType)) {
                        throw new TypeError(`Type '${(0, types_1.typeToString)(initType)}' is not assignable to type '${(0, types_1.typeToString)(varType)}'`, stmt.line, stmt.column);
                    }
                }
            }
        }
        else {
            // Type inference
            if (!stmt.initializer) {
                throw new TypeError(`Variable '${stmt.name}' must have either a type annotation or an initializer`, stmt.line, stmt.column);
            }
            varType = this.checkExpression(stmt.initializer);
        }
        // Define variable in environment
        // Rule: Immutable by default
        this.env.define(stmt.name, varType, stmt.mutable);
    }
    /**
     * Check block statement
     */
    checkBlockStatement(stmt) {
        this.env.enterScope();
        for (const innerStmt of stmt.statements) {
            this.checkStatement(innerStmt);
        }
        this.env.exitScope();
    }
    /**
     * Check if statement
     */
    checkIfStatement(stmt) {
        const condType = this.checkExpression(stmt.condition);
        // Condition must be bool
        if (!(0, types_1.typeEquals)(condType, (0, types_1.primitiveType)('bool'))) {
            throw new TypeError(`If condition must be of type 'bool', got '${(0, types_1.typeToString)(condType)}'`, stmt.line, stmt.column);
        }
        this.checkStatement(stmt.thenBranch);
        if (stmt.elseBranch) {
            this.checkStatement(stmt.elseBranch);
        }
    }
    /**
     * Check while statement
     */
    checkWhileStatement(stmt) {
        const condType = this.checkExpression(stmt.condition);
        if (!(0, types_1.typeEquals)(condType, (0, types_1.primitiveType)('bool'))) {
            throw new TypeError(`While condition must be of type 'bool', got '${(0, types_1.typeToString)(condType)}'`, stmt.line, stmt.column);
        }
        this.checkStatement(stmt.body);
    }
    /**
     * Check for statement
     */
    checkForStatement(stmt) {
        const iterType = this.checkExpression(stmt.iterable);
        // Iterable must be array, range, or string
        let elementType;
        if (iterType.kind === 'ArrayType') {
            elementType = iterType.elementType;
        }
        else if (iterType.kind === 'PrimitiveType' && iterType.name === 'string') {
            // Iterating over string yields chars
            elementType = (0, types_1.primitiveType)('char');
        }
        else {
            // Assume range (0..10) produces numbers
            elementType = (0, types_1.primitiveType)('number');
        }
        this.env.enterScope();
        this.env.define(stmt.variable, elementType, false);
        this.checkStatement(stmt.body);
        this.env.exitScope();
    }
    /**
     * Check loop statement
     */
    checkLoopStatement(stmt) {
        this.checkStatement(stmt.body);
    }
    /**
     * Check return statement
     */
    checkReturnStatement(stmt) {
        if (stmt.value) {
            this.checkExpression(stmt.value);
        }
        // TODO: Check return type matches function signature
    }
    /**
     * Check function declaration
     */
    checkFunctionDeclaration(stmt) {
        const paramTypes = [];
        this.env.enterScope();
        // Add parameters to scope
        for (const param of stmt.params) {
            if (!param.type) {
                throw new TypeError(`Parameter '${param.name}' must have a type annotation`, stmt.line, stmt.column);
            }
            const paramType = this.resolveTypeAnnotation(param.type);
            paramTypes.push(paramType);
            this.env.define(param.name, paramType, param.mutable);
        }
        // Check function body
        this.checkStatement(stmt.body);
        this.env.exitScope();
        // Define function in outer scope
        const returnType = stmt.returnType
            ? this.resolveTypeAnnotation(stmt.returnType)
            : (0, types_1.primitiveType)('void');
        const funcType = (0, types_1.functionType)(paramTypes, returnType);
        this.env.define(stmt.name, funcType, false);
    }
    /**
     * Check an expression and return its type
     */
    checkExpression(expr) {
        switch (expr.exprKind) {
            case 'NumberLiteral':
                return (0, types_1.primitiveType)('number');
            case 'StringLiteral':
                return (0, types_1.primitiveType)('string');
            case 'CharLiteral':
                return (0, types_1.primitiveType)('char');
            case 'BooleanLiteral':
                return (0, types_1.primitiveType)('bool');
            case 'NullLiteral':
                // Return a special null type that can be assigned to Option types
                return { kind: 'NullType' };
            case 'Identifier':
                return this.checkIdentifier(expr);
            case 'BinaryExpression':
                return this.checkBinaryExpression(expr);
            case 'UnaryExpression':
                return this.checkUnaryExpression(expr);
            case 'CallExpression':
                return this.checkCallExpression(expr);
            case 'MemberExpression':
                return this.checkMemberExpression(expr);
            case 'ArrayLiteral':
                return this.checkArrayLiteral(expr);
            case 'TupleLiteral':
                return this.checkTupleLiteral(expr);
            case 'RangeExpression':
                return this.checkRangeExpression(expr);
            case 'ObjectLiteral':
                return this.checkObjectLiteral(expr);
            case 'StaticMethodExpression':
                return this.checkStaticMethodExpression(expr);
            case 'UnitLiteral':
                return (0, types_1.primitiveType)('void');
            case 'MatchExpression':
                return this.checkMatchExpression(expr);
            case 'IfExpression':
                return this.checkIfExpression(expr);
            case 'LambdaExpression':
                return this.checkLambdaExpression(expr);
            default: {
                const unknownExpr = expr;
                throw new TypeError(`Unsupported expression type: ${unknownExpr.exprKind}`, unknownExpr.line, unknownExpr.column);
            }
        }
    }
    /**
     * Check identifier
     */
    checkIdentifier(expr) {
        if (!this.env.isDefined(expr.name)) {
            throw new TypeError(`Variable '${expr.name}' is not defined`, expr.line, expr.column);
        }
        return this.env.getType(expr.name);
    }
    /**
     * Check binary expression
     */
    checkBinaryExpression(expr) {
        const leftType = this.checkExpression(expr.left);
        const rightType = this.checkExpression(expr.right);
        // Rule: No Implicit Coercion
        // Both sides must have the same type
        if (!(0, types_1.typeEquals)(leftType, rightType)) {
            throw new TypeError(`Cannot apply operator '${expr.operator}' to types '${(0, types_1.typeToString)(leftType)}' and '${(0, types_1.typeToString)(rightType)}'`, expr.line, expr.column);
        }
        // Determine result type based on operator
        switch (expr.operator) {
            case '+':
                // '+' can be used for number addition or string concatenation
                if ((0, types_1.typeEquals)(leftType, (0, types_1.primitiveType)('string'))) {
                    return (0, types_1.primitiveType)('string');
                }
                if (!(0, types_1.typeEquals)(leftType, (0, types_1.primitiveType)('number'))) {
                    throw new TypeError(`Operator '+' requires 'number' or 'string' operands, got '${(0, types_1.typeToString)(leftType)}'`, expr.line, expr.column);
                }
                return (0, types_1.primitiveType)('number');
            case '-':
            case '*':
            case '/':
            case '%':
            case '**':
                // Arithmetic operators require numbers
                if (!(0, types_1.typeEquals)(leftType, (0, types_1.primitiveType)('number'))) {
                    throw new TypeError(`Operator '${expr.operator}' requires 'number' operands, got '${(0, types_1.typeToString)(leftType)}'`, expr.line, expr.column);
                }
                return (0, types_1.primitiveType)('number');
            case '==':
            case '!=':
            case '<':
            case '>':
            case '<=':
            case '>=':
                // Comparison operators return bool
                return (0, types_1.primitiveType)('bool');
            case '&&':
            case '||':
                // Logical operators require bool
                if (!(0, types_1.typeEquals)(leftType, (0, types_1.primitiveType)('bool'))) {
                    throw new TypeError(`Operator '${expr.operator}' requires 'bool' operands, got '${(0, types_1.typeToString)(leftType)}'`, expr.line, expr.column);
                }
                return (0, types_1.primitiveType)('bool');
            case '=':
            case '+=':
            case '-=':
            case '*=':
            case '/=':
            case '%=':
                // Assignment operators
                // Check if left side is mutable
                if (expr.left.exprKind === 'Identifier') {
                    const name = expr.left.name;
                    if (!this.env.isMutable(name)) {
                        throw new TypeError(`Cannot assign to immutable variable '${name}'`, expr.line, expr.column);
                    }
                }
                return leftType;
            default:
                throw new TypeError(`Unknown operator: ${expr.operator}`, expr.line, expr.column);
        }
    }
    /**
     * Check unary expression
     */
    checkUnaryExpression(expr) {
        const operandType = this.checkExpression(expr.operand);
        switch (expr.operator) {
            case '-':
                if (!(0, types_1.typeEquals)(operandType, (0, types_1.primitiveType)('number'))) {
                    throw new TypeError(`Unary '-' requires 'number' operand, got '${(0, types_1.typeToString)(operandType)}'`, expr.line, expr.column);
                }
                return (0, types_1.primitiveType)('number');
            case '!':
                if (!(0, types_1.typeEquals)(operandType, (0, types_1.primitiveType)('bool'))) {
                    throw new TypeError(`Unary '!' requires 'bool' operand, got '${(0, types_1.typeToString)(operandType)}'`, expr.line, expr.column);
                }
                return (0, types_1.primitiveType)('bool');
            default:
                throw new TypeError(`Unknown unary operator: ${expr.operator}`, expr.line, expr.column);
        }
    }
    /**
     * Check call expression
     */
    checkCallExpression(expr) {
        // Check for method call: obj.method()
        if (expr.callee.exprKind === 'MemberExpression') {
            const memberExpr = expr.callee;
            const objectType = this.checkExpression(memberExpr.object);
            const methodName = !memberExpr.computed ? memberExpr.property.name : '';
            // Built-in methods on String
            if (objectType.kind === 'PrimitiveType' && objectType.name === 'string' && !memberExpr.computed) {
                switch (methodName) {
                    case 'len':
                        return (0, types_1.primitiveType)('number');
                    case 'char_at':
                        if (expr.args.length !== 1) {
                            throw new TypeError(`char_at() expects 1 argument`, expr.line, expr.column);
                        }
                        this.checkExpression(expr.args[0]); // index: number
                        return (0, types_1.primitiveType)('char');
                    case 'substring':
                        for (const arg of expr.args)
                            this.checkExpression(arg);
                        return (0, types_1.primitiveType)('string');
                    case 'to_string':
                        return (0, types_1.primitiveType)('string');
                    case 'concat':
                        if (expr.args.length !== 1) {
                            throw new TypeError(`concat() expects 1 argument`, expr.line, expr.column);
                        }
                        this.checkExpression(expr.args[0]);
                        return (0, types_1.primitiveType)('string');
                    case 'starts_with':
                    case 'ends_with':
                    case 'contains':
                        if (expr.args.length !== 1) {
                            throw new TypeError(`${methodName}() expects 1 argument`, expr.line, expr.column);
                        }
                        this.checkExpression(expr.args[0]);
                        return (0, types_1.primitiveType)('bool');
                    case 'parse_f64':
                    case 'parse_f32':
                    case 'parse_i32':
                    case 'parse_i64':
                    case 'parse_number':
                        return (0, types_1.primitiveType)('number');
                    case 'trim':
                    case 'to_lowercase':
                    case 'to_uppercase':
                    case 'slice':
                        for (const arg of expr.args)
                            this.checkExpression(arg);
                        return (0, types_1.primitiveType)('string');
                    case 'split':
                        for (const arg of expr.args)
                            this.checkExpression(arg);
                        return (0, types_1.arrayType)((0, types_1.primitiveType)('string'));
                    case 'chars':
                        return (0, types_1.arrayType)((0, types_1.primitiveType)('char'));
                    case 'is_empty':
                        return (0, types_1.primitiveType)('bool');
                    default:
                        // Be permissive - allow unknown string methods
                        for (const arg of expr.args)
                            this.checkExpression(arg);
                        return (0, types_1.unknownType)();
                }
            }
            // Built-in methods on Array
            if (objectType.kind === 'ArrayType' && !memberExpr.computed) {
                const arrType = objectType;
                switch (methodName) {
                    case 'len':
                        return (0, types_1.primitiveType)('number');
                    case 'push':
                        if (expr.args.length !== 1) {
                            throw new TypeError(`push() expects 1 argument`, expr.line, expr.column);
                        }
                        this.checkExpression(expr.args[0]);
                        return (0, types_1.primitiveType)('void');
                    case 'pop':
                        return arrType.elementType;
                    case 'get':
                        if (expr.args.length !== 1) {
                            throw new TypeError(`get() expects 1 argument`, expr.line, expr.column);
                        }
                        this.checkExpression(expr.args[0]);
                        return arrType.elementType;
                    default:
                        throw new TypeError(`Method '${methodName}' not found on array`, expr.line, expr.column);
                }
            }
            // Built-in methods on Char
            if (objectType.kind === 'PrimitiveType' && objectType.name === 'char' && !memberExpr.computed) {
                switch (methodName) {
                    case 'to_string':
                        return (0, types_1.primitiveType)('string');
                    case 'to_number':
                        return (0, types_1.primitiveType)('number');
                    default:
                        throw new TypeError(`Method '${methodName}' not found on char`, expr.line, expr.column);
                }
            }
            // Built-in methods on Number
            if (objectType.kind === 'PrimitiveType' && objectType.name === 'number' && !memberExpr.computed) {
                switch (methodName) {
                    case 'to_string':
                        return (0, types_1.primitiveType)('string');
                    case 'to_char':
                        return (0, types_1.primitiveType)('char');
                    default:
                        throw new TypeError(`Method '${methodName}' not found on number`, expr.line, expr.column);
                }
            }
            // Built-in methods on Option
            if (objectType.kind === 'OptionType' && !memberExpr.computed) {
                const optType = objectType;
                switch (methodName) {
                    case 'is_some':
                    case 'is_none':
                        return (0, types_1.primitiveType)('bool');
                    case 'unwrap':
                        return optType.innerType;
                    case 'unwrap_or':
                        if (expr.args.length !== 1) {
                            throw new TypeError(`unwrap_or() expects 1 argument`, expr.line, expr.column);
                        }
                        this.checkExpression(expr.args[0]);
                        return optType.innerType;
                    case 'map':
                        for (const arg of expr.args)
                            this.checkExpression(arg);
                        return (0, types_1.optionType)((0, types_1.unknownType)());
                    default:
                        throw new TypeError(`Method '${methodName}' not found on Option`, expr.line, expr.column);
                }
            }
            // Built-in methods on Result
            if (objectType.kind === 'ResultType' && !memberExpr.computed) {
                const resType = objectType;
                switch (methodName) {
                    case 'is_ok':
                    case 'is_err':
                        return (0, types_1.primitiveType)('bool');
                    case 'unwrap':
                        return resType.okType;
                    case 'unwrap_or':
                        if (expr.args.length !== 1) {
                            throw new TypeError(`unwrap_or() expects 1 argument`, expr.line, expr.column);
                        }
                        this.checkExpression(expr.args[0]);
                        return resType.okType;
                    case 'unwrap_err':
                        return resType.errType;
                    case 'map':
                    case 'map_err':
                        for (const arg of expr.args)
                            this.checkExpression(arg);
                        return (0, types_1.resultType)((0, types_1.unknownType)(), (0, types_1.unknownType)());
                    default:
                        throw new TypeError(`Method '${methodName}' not found on Result`, expr.line, expr.column);
                }
            }
            // Check if it's a method call on a struct
            if (objectType.kind === 'StructType') {
                const structType = objectType;
                // Look up method
                const methodType = this.getMethodType(structType.name, methodName);
                if (methodType && methodType.kind === 'FunctionType') {
                    const funcType = methodType;
                    // Check argument count (self is implicit, not in args)
                    if (expr.args.length !== funcType.paramTypes.length) {
                        throw new TypeError(`Method '${methodName}' expected ${funcType.paramTypes.length} arguments, got ${expr.args.length}`, expr.line, expr.column);
                    }
                    // Check argument types
                    for (let i = 0; i < expr.args.length; i++) {
                        const argType = this.checkExpression(expr.args[i]);
                        const paramType = funcType.paramTypes[i];
                        if (!(0, types_1.isAssignable)(argType, paramType)) {
                            throw new TypeError(`Argument ${i + 1}: type '${(0, types_1.typeToString)(argType)}' is not assignable to type '${(0, types_1.typeToString)(paramType)}'`, expr.line, expr.column);
                        }
                    }
                    return funcType.returnType;
                }
                // Not a method, might be a field that's a function
            }
        }
        // Check for special builtin functions by name
        if (expr.callee.exprKind === 'Identifier') {
            const funcName = expr.callee.name;
            // println accepts any number of arguments of any type
            if (funcName === 'println') {
                for (const arg of expr.args) {
                    this.checkExpression(arg); // Just verify arguments are valid expressions
                }
                return (0, types_1.primitiveType)('void');
            }
            // to_string accepts any type
            if (funcName === 'to_string') {
                if (expr.args.length !== 1) {
                    throw new TypeError(`to_string() expects 1 argument`, expr.line, expr.column);
                }
                this.checkExpression(expr.args[0]);
                return (0, types_1.primitiveType)('string');
            }
            // len accepts string or array
            if (funcName === 'len') {
                if (expr.args.length !== 1) {
                    throw new TypeError(`len() expects 1 argument`, expr.line, expr.column);
                }
                const argType = this.checkExpression(expr.args[0]);
                if (argType.kind !== 'ArrayType' && !(argType.kind === 'PrimitiveType' && argType.name === 'string')) {
                    throw new TypeError(`len() expects a string or array argument`, expr.line, expr.column);
                }
                return (0, types_1.primitiveType)('number');
            }
            // char_at accepts string and number
            if (funcName === 'char_at') {
                if (expr.args.length !== 2) {
                    throw new TypeError(`char_at() expects 2 arguments`, expr.line, expr.column);
                }
                this.checkExpression(expr.args[0]);
                this.checkExpression(expr.args[1]);
                return (0, types_1.primitiveType)('char');
            }
            // push accepts array and element
            if (funcName === 'push') {
                if (expr.args.length !== 2) {
                    throw new TypeError(`push() expects 2 arguments`, expr.line, expr.column);
                }
                this.checkExpression(expr.args[0]);
                this.checkExpression(expr.args[1]);
                return (0, types_1.primitiveType)('void');
            }
            // pop accepts array
            if (funcName === 'pop') {
                if (expr.args.length !== 1) {
                    throw new TypeError(`pop() expects 1 argument`, expr.line, expr.column);
                }
                const argType = this.checkExpression(expr.args[0]);
                if (argType.kind === 'ArrayType') {
                    return argType.elementType;
                }
                return (0, types_1.primitiveType)('number'); // fallback
            }
            // type_of accepts any type
            if (funcName === 'type_of') {
                if (expr.args.length !== 1) {
                    throw new TypeError(`type_of() expects 1 argument`, expr.line, expr.column);
                }
                this.checkExpression(expr.args[0]);
                return (0, types_1.primitiveType)('string');
            }
            // get_args returns string array
            if (funcName === 'get_args') {
                if (expr.args.length !== 0) {
                    throw new TypeError(`get_args() expects 0 arguments`, expr.line, expr.column);
                }
                return (0, types_1.arrayType)((0, types_1.primitiveType)('string'));
            }
            // assert accepts bool and optional string
            if (funcName === 'assert') {
                if (expr.args.length < 1 || expr.args.length > 2) {
                    throw new TypeError(`assert() expects 1 or 2 arguments`, expr.line, expr.column);
                }
                for (const arg of expr.args) {
                    this.checkExpression(arg);
                }
                return (0, types_1.primitiveType)('void');
            }
            // panic accepts any type for message
            if (funcName === 'panic') {
                if (expr.args.length !== 1) {
                    throw new TypeError(`panic() expects 1 argument`, expr.line, expr.column);
                }
                this.checkExpression(expr.args[0]);
                return (0, types_1.primitiveType)('void');
            }
            // Option constructors
            if (funcName === 'Some') {
                if (expr.args.length !== 1) {
                    throw new TypeError(`Some() expects 1 argument`, expr.line, expr.column);
                }
                this.checkExpression(expr.args[0]);
                return (0, types_1.optionType)((0, types_1.unknownType)());
            }
            if (funcName === 'None') {
                if (expr.args.length !== 0) {
                    throw new TypeError(`None() expects 0 arguments`, expr.line, expr.column);
                }
                return (0, types_1.optionType)((0, types_1.unknownType)());
            }
            // Result constructors
            if (funcName === 'Ok') {
                if (expr.args.length !== 1) {
                    throw new TypeError(`Ok() expects 1 argument`, expr.line, expr.column);
                }
                this.checkExpression(expr.args[0]);
                return (0, types_1.resultType)((0, types_1.unknownType)(), (0, types_1.unknownType)());
            }
            if (funcName === 'Err') {
                if (expr.args.length !== 1) {
                    throw new TypeError(`Err() expects 1 argument`, expr.line, expr.column);
                }
                this.checkExpression(expr.args[0]);
                return (0, types_1.resultType)((0, types_1.unknownType)(), (0, types_1.unknownType)());
            }
            // Option utilities
            if (funcName === 'is_some' || funcName === 'is_none') {
                if (expr.args.length !== 1) {
                    throw new TypeError(`${funcName}() expects 1 argument`, expr.line, expr.column);
                }
                this.checkExpression(expr.args[0]);
                return (0, types_1.primitiveType)('bool');
            }
            // Result utilities
            if (funcName === 'is_ok' || funcName === 'is_err') {
                if (expr.args.length !== 1) {
                    throw new TypeError(`${funcName}() expects 1 argument`, expr.line, expr.column);
                }
                this.checkExpression(expr.args[0]);
                return (0, types_1.primitiveType)('bool');
            }
            // unwrap - accepts Option or Result
            if (funcName === 'unwrap') {
                if (expr.args.length !== 1) {
                    throw new TypeError(`unwrap() expects 1 argument`, expr.line, expr.column);
                }
                this.checkExpression(expr.args[0]);
                return (0, types_1.primitiveType)('number'); // generic return
            }
            // unwrap_or - accepts Option and default value
            if (funcName === 'unwrap_or') {
                if (expr.args.length !== 2) {
                    throw new TypeError(`unwrap_or() expects 2 arguments`, expr.line, expr.column);
                }
                this.checkExpression(expr.args[0]);
                this.checkExpression(expr.args[1]);
                return (0, types_1.primitiveType)('number'); // generic return
            }
            // unwrap_err - accepts Result
            if (funcName === 'unwrap_err') {
                if (expr.args.length !== 1) {
                    throw new TypeError(`unwrap_err() expects 1 argument`, expr.line, expr.column);
                }
                this.checkExpression(expr.args[0]);
                return (0, types_1.primitiveType)('string'); // generic return (error type)
            }
            // map_option, map_result - accepts Option/Result and function
            if (funcName === 'map_option' || funcName === 'map_result') {
                if (expr.args.length !== 2) {
                    throw new TypeError(`${funcName}() expects 2 arguments`, expr.line, expr.column);
                }
                this.checkExpression(expr.args[0]);
                this.checkExpression(expr.args[1]);
                return funcName === 'map_option' ? (0, types_1.optionType)((0, types_1.unknownType)()) : (0, types_1.resultType)((0, types_1.unknownType)(), (0, types_1.unknownType)());
            }
        }
        const calleeType = this.checkExpression(expr.callee);
        if (calleeType.kind !== 'FunctionType') {
            throw new TypeError(`Cannot call non-function type '${(0, types_1.typeToString)(calleeType)}'`, expr.line, expr.column);
        }
        const funcType = calleeType;
        // Check argument count
        if (expr.args.length !== funcType.paramTypes.length) {
            throw new TypeError(`Expected ${funcType.paramTypes.length} arguments, got ${expr.args.length}`, expr.line, expr.column);
        }
        // Check argument types
        for (let i = 0; i < expr.args.length; i++) {
            const argType = this.checkExpression(expr.args[i]);
            const paramType = funcType.paramTypes[i];
            if (!(0, types_1.isAssignable)(argType, paramType)) {
                throw new TypeError(`Argument ${i + 1}: type '${(0, types_1.typeToString)(argType)}' is not assignable to type '${(0, types_1.typeToString)(paramType)}'`, expr.line, expr.column);
            }
        }
        return funcType.returnType;
    }
    /**
     * Check member expression
     */
    checkMemberExpression(expr) {
        const objectType = this.checkExpression(expr.object);
        if (objectType.kind === 'StructType') {
            const sType = objectType;
            const propertyName = expr.property.name;
            // Check for field first
            if (sType.fields && sType.fields.has(propertyName)) {
                return sType.fields.get(propertyName).type;
            }
            // Check for method
            const methodType = this.getMethodType(sType.name, propertyName);
            if (methodType) {
                return methodType;
            }
            throw new TypeError(`Property '${propertyName}' does not exist on type '${sType.name}'`, expr.line, expr.column);
        }
        // Handle array types
        if (objectType.kind === 'ArrayType') {
            if (expr.computed) {
                // arr[i] - returns element type
                return objectType.elementType;
            }
            // Array methods
            const methodName = expr.property.name;
            if (methodName === 'len' || methodName === 'length') {
                return (0, types_1.functionType)([], (0, types_1.primitiveType)('number'));
            }
            if (methodName === 'push') {
                return (0, types_1.functionType)([objectType.elementType], (0, types_1.primitiveType)('void'));
            }
            if (methodName === 'pop') {
                return (0, types_1.functionType)([], objectType.elementType);
            }
            if (methodName === 'map' || methodName === 'filter' || methodName === 'forEach') {
                return (0, types_1.functionType)([(0, types_1.unknownType)()], (0, types_1.unknownType)());
            }
        }
        // Handle string methods
        if (objectType.kind === 'PrimitiveType' && objectType.name === 'string') {
            const methodName = expr.property.name;
            if (methodName === 'len' || methodName === 'length') {
                return (0, types_1.functionType)([], (0, types_1.primitiveType)('number'));
            }
            if (expr.computed) {
                return (0, types_1.primitiveType)('char');
            }
            // Allow any string method
            return (0, types_1.functionType)([], (0, types_1.unknownType)());
        }
        // For unknown types, be permissive
        if (objectType.kind === 'UnknownType' || objectType.kind === 'NullType') {
            return (0, types_1.unknownType)();
        }
        // For OptionType, allow methods like .map(), .unwrap(), etc.
        if (objectType.kind === 'OptionType') {
            return (0, types_1.functionType)([(0, types_1.unknownType)()], (0, types_1.unknownType)());
        }
        throw new TypeError(`Cannot access property on type '${(0, types_1.typeToString)(objectType)}'`, expr.line, expr.column);
    }
    /**
     * Check static method expression (Type::method or Enum::Variant)
     */
    checkStaticMethodExpression(expr) {
        const { typeName, methodName } = expr;
        // First, check if it's an enum variant
        const enumType = this.registry.lookupEnum(typeName);
        if (enumType && enumType.kind === 'EnumType') {
            const enumT = enumType;
            if (enumT.variants.has(methodName)) {
                // Return the enum type itself (the variant is of the enum type)
                return enumType;
            }
        }
        // Handle built-in generic type constructors
        if (typeName === 'Box' && methodName === 'new') {
            // Box::new(x) returns a function that takes any T and returns T
            return (0, types_1.functionType)([(0, types_1.unknownType)()], (0, types_1.unknownType)());
        }
        if (typeName === 'Some') {
            // Some is a constructor for Option
            return (0, types_1.functionType)([(0, types_1.unknownType)()], (0, types_1.optionType)((0, types_1.unknownType)()));
        }
        if (typeName === 'Ok') {
            // Ok is a constructor for Result
            return (0, types_1.functionType)([(0, types_1.unknownType)()], (0, types_1.resultType)((0, types_1.unknownType)(), (0, types_1.unknownType)()));
        }
        if (typeName === 'Err') {
            // Err is a constructor for Result
            return (0, types_1.functionType)([(0, types_1.unknownType)()], (0, types_1.resultType)((0, types_1.unknownType)(), (0, types_1.unknownType)()));
        }
        // Look up static method in structMethods
        const methods = this.structMethods.get(typeName);
        if (methods && methods.has(methodName)) {
            return methods.get(methodName);
        }
        throw new TypeError(`Static method '${methodName}' not found on type '${typeName}'`, expr.line, expr.column);
    }
    /**
     * Check match expression
     */
    checkMatchExpression(expr) {
        // Check the subject expression
        this.checkExpression(expr.subject);
        // Check each arm and collect result types
        let resultType = null;
        for (const arm of expr.arms) {
            // Check pattern (for now, just validate it parses)
            if (arm.pattern.kind === 'Literal') {
                this.checkExpression(arm.pattern.value);
            }
            // Check body
            let armType;
            if ('stmtKind' in arm.body && arm.body.stmtKind === 'BlockStatement') {
                // Block - check statements and return void or last expr type
                this.checkStatement(arm.body);
                armType = (0, types_1.primitiveType)('void');
            }
            else {
                // Expression
                armType = this.checkExpression(arm.body);
            }
            if (resultType === null) {
                resultType = armType;
            }
            // Note: For now, we don't enforce all arms return same type
        }
        return resultType || (0, types_1.primitiveType)('void');
    }
    /**
     * Check if expression
     */
    checkIfExpression(expr) {
        // Check condition is boolean
        const condType = this.checkExpression(expr.condition);
        if (!(0, types_1.typeEquals)(condType, (0, types_1.primitiveType)('bool'))) {
            throw new TypeError(`If condition must be of type 'bool', got '${(0, types_1.typeToString)(condType)}'`, expr.line, expr.column);
        }
        // Check then branch (get the type of the last expression in block)
        const thenType = this.checkBranchType(expr.thenBranch);
        // Check else branch
        const elseType = this.checkBranchType(expr.elseBranch);
        // Return the more specific type (non-null/non-void)
        if (thenType.kind === 'NullType' || thenType.kind === 'PrimitiveType' && thenType.name === 'void') {
            return elseType;
        }
        return thenType;
    }
    /**
     * Get the type of a branch (block or expression), inferring from last statement
     */
    checkBranchType(branch) {
        if ('stmtKind' in branch && branch.stmtKind === 'BlockStatement') {
            const block = branch;
            // Check all statements
            for (const stmt of block.statements) {
                this.checkStatement(stmt);
            }
            // Return the type of the last expression statement if any
            if (block.statements.length > 0) {
                const lastStmt = block.statements[block.statements.length - 1];
                if (lastStmt.stmtKind === 'ExpressionStatement') {
                    return this.checkExpression(lastStmt.expression);
                }
            }
            return (0, types_1.primitiveType)('void');
        }
        return this.checkExpression(branch);
    }
    /**
     * Check lambda expression: |x| expr or (x) => expr
     */
    checkLambdaExpression(expr) {
        // Create new scope for lambda
        this.env.enterScope();
        // Define parameters in scope
        const paramTypes = [];
        for (const param of expr.params) {
            const paramType = param.type ? this.resolveTypeAnnotation(param.type) : (0, types_1.unknownType)();
            paramTypes.push(paramType);
            this.env.define(param.name, paramType, param.mutable);
        }
        // Check body
        let returnType;
        if ('stmtKind' in expr.body && expr.body.stmtKind === 'BlockStatement') {
            this.checkStatement(expr.body);
            returnType = expr.returnType ? this.resolveTypeAnnotation(expr.returnType) : (0, types_1.primitiveType)('void');
        }
        else {
            returnType = this.checkExpression(expr.body);
        }
        this.env.exitScope();
        return (0, types_1.functionType)(paramTypes, returnType);
    }
    /**
     * Check array literal
     */
    checkArrayLiteral(expr) {
        if (expr.elements.length === 0) {
            // Empty array - return special empty array type that's compatible with any array
            return { kind: 'EmptyArrayType' };
        }
        const firstType = this.checkExpression(expr.elements[0]);
        // All elements must have the same type
        for (let i = 1; i < expr.elements.length; i++) {
            const elemType = this.checkExpression(expr.elements[i]);
            if (!(0, types_1.typeEquals)(elemType, firstType)) {
                throw new TypeError(`All array elements must have the same type. Expected '${(0, types_1.typeToString)(firstType)}', got '${(0, types_1.typeToString)(elemType)}'`, expr.line, expr.column);
            }
        }
        return (0, types_1.arrayType)(firstType);
    }
    /**
     * Check tuple literal
     */
    checkTupleLiteral(expr) {
        const elementTypes = expr.elements.map(elem => this.checkExpression(elem));
        return { kind: 'TupleType', elementTypes };
    }
    /**
     * Check range expression
     */
    checkRangeExpression(expr) {
        const startType = this.checkExpression(expr.start);
        const endType = this.checkExpression(expr.end);
        if (!(0, types_1.typeEquals)(startType, (0, types_1.primitiveType)('number')) ||
            !(0, types_1.typeEquals)(endType, (0, types_1.primitiveType)('number'))) {
            throw new TypeError('Range bounds must be numbers', expr.line, expr.column);
        }
        // Range produces an iterable of numbers
        return (0, types_1.arrayType)((0, types_1.primitiveType)('number'));
    }
    /**
     * Check object literal
     *
     * Try to match against a known struct type
     */
    checkObjectLiteral(expr) {
        // Check each property
        const fieldTypes = new Map();
        for (const prop of expr.properties) {
            const valueType = this.checkExpression(prop.value);
            fieldTypes.set(prop.key, { type: valueType, mutable: false });
        }
        // Try to find a matching struct type
        for (const [structName, structType] of this.registry.getAllStructs()) {
            if (this.matchesStruct(fieldTypes, structType)) {
                return structType;
            }
        }
        // No matching struct found, return anonymous struct type
        return (0, types_1.structType)('AnonymousStruct', fieldTypes);
    }
    /**
     * Check if field types match a struct type
     */
    matchesStruct(fieldTypes, structType) {
        if (structType.kind !== 'StructType')
            return false;
        const structFields = structType.fields;
        // Check all struct fields are present
        for (const [fieldName, fieldInfo] of structFields) {
            const providedField = fieldTypes.get(fieldName);
            if (!providedField)
                return false;
            if (!(0, types_1.typeEquals)(providedField.type, fieldInfo.type))
                return false;
        }
        // Check no extra fields
        for (const fieldName of fieldTypes.keys()) {
            if (!structFields.has(fieldName))
                return false;
        }
        return true;
    }
    /**
     * Resolve type annotation to Type
     */
    resolveTypeAnnotation(annotation) {
        switch (annotation.typeKind) {
            case 'PrimitiveType':
                return (0, types_1.primitiveType)(annotation.name);
            case 'ArrayType': {
                const elemType = this.resolveTypeAnnotation(annotation.elementType);
                return (0, types_1.arrayType)(elemType);
            }
            case 'IdentifierType': {
                const name = annotation.name;
                // Handle numeric type aliases (i32, i64, f32, f64, etc. -> number)
                const numericAliases = ['i8', 'i16', 'i32', 'i64', 'u8', 'u16', 'u32', 'u64', 'f32', 'f64', 'int', 'float', 'usize', 'isize'];
                if (numericAliases.includes(name)) {
                    return (0, types_1.primitiveType)('number');
                }
                const type = this.registry.lookup(name);
                if (!type) {
                    throw new Error(`Type '${name}' is not defined`);
                }
                return type;
            }
            case 'TupleType': {
                const tupleAnnotation = annotation;
                const elementTypes = tupleAnnotation.elementTypes.map(t => this.resolveTypeAnnotation(t));
                return { kind: 'TupleType', elementTypes };
            }
            case 'GenericType': {
                const genericAnnotation = annotation;
                const name = genericAnnotation.name;
                const typeArgs = (genericAnnotation.typeArgs || []).map((t) => this.resolveTypeAnnotation(t));
                // Handle well-known generic types
                if (name === 'Option' && typeArgs.length === 1) {
                    return (0, types_1.optionType)(typeArgs[0]);
                }
                if (name === 'Result' && typeArgs.length === 2) {
                    return (0, types_1.resultType)(typeArgs[0], typeArgs[1]);
                }
                if (name === 'Box' && typeArgs.length === 1) {
                    // Box<T> is just T at runtime (no indirection in interpreter)
                    return typeArgs[0];
                }
                if (name === 'Vec' && typeArgs.length === 1) {
                    // Vec<T> is array of T
                    return (0, types_1.arrayType)(typeArgs[0]);
                }
                // For other generic types, return a generic type
                return { kind: 'GenericType', name, typeArgs };
            }
            default:
                throw new Error(`Unsupported type annotation: ${annotation.typeKind}`);
        }
    }
    /**
     * Get all type errors
     */
    getErrors() {
        return this.errors;
    }
    /**
     * Check AST program and return the checked program
     */
    check(program) {
        this.checkProgram(program);
        return program;
    }
    /**
     * Check import statement
     *
     * 1. Load the imported module
     * 2. Verify each imported symbol exists in the module's exports
     * 3. Bind imported symbols to local scope with their types
     */
    checkImportStatement(stmt) {
        // Resolve module path
        const absolutePath = this.moduleLoader.resolveModulePath(stmt.module, this.currentFilePath);
        // Load the module (or get from cache)
        let moduleInfo;
        try {
            moduleInfo = this.moduleLoader.load(stmt.module, this.currentFilePath);
        }
        catch (error) {
            throw new TypeError(`Failed to load module '${stmt.module}': ${error.message}`, stmt.line, stmt.column);
        }
        // Pre-register all type names from the module (for forward reference resolution)
        for (const moduleStmt of moduleInfo.ast.statements) {
            if (moduleStmt.stmtKind === 'StructDeclaration') {
                const structDecl = moduleStmt;
                if (!this.registry.lookup(structDecl.name)) {
                    this.registerStructName(structDecl);
                }
            }
            else if (moduleStmt.stmtKind === 'EnumDeclaration') {
                const enumDecl = moduleStmt;
                if (!this.registry.lookupEnum(enumDecl.name)) {
                    this.registerEnumName(enumDecl);
                }
            }
        }
        // Now resolve all module types (fields can reference other types from the module)
        for (const moduleStmt of moduleInfo.ast.statements) {
            if (moduleStmt.stmtKind === 'StructDeclaration') {
                this.collectStructType(moduleStmt);
            }
            else if (moduleStmt.stmtKind === 'EnumDeclaration') {
                this.collectEnumType(moduleStmt);
            }
        }
        // Check each import specifier
        for (const specifier of stmt.imports) {
            const exportInfo = moduleInfo.exports.get(specifier.name);
            if (!exportInfo) {
                throw new TypeError(`Module '${stmt.module}' does not export '${specifier.name}'`, stmt.line, stmt.column);
            }
            // Get the type of the exported symbol
            const exportType = this.getExportType(exportInfo);
            // Use alias if provided, otherwise use original name
            const localName = specifier.alias || specifier.name;
            // Bind to local scope
            this.env.define(localName, exportType, false);
            // For struct imports, also process impl blocks from the module
            if (exportInfo.kind === 'struct') {
                this.processImplBlocksForStruct(moduleInfo.ast, specifier.name);
            }
        }
    }
    /**
     * Process impl blocks for an imported struct
     */
    processImplBlocksForStruct(ast, structName) {
        for (const stmt of ast.statements) {
            if (stmt.stmtKind === 'ImplDeclaration') {
                const implDecl = stmt;
                if (implDecl.structName === structName) {
                    this.collectImplMethods(implDecl);
                }
            }
        }
    }
    /**
     * Check export statement
     *
     * Just type check the inner declaration
     */
    checkExportStatement(stmt) {
        this.checkStatement(stmt.declaration);
    }
    /**
     * Check impl declaration
     *
     * Register methods for the struct and type check each method
     */
    checkImplDeclaration(stmt) {
        const structType = this.registry.lookup(stmt.structName);
        if (!structType || structType.kind !== 'StructType') {
            throw new TypeError(`Cannot implement methods for unknown type '${stmt.structName}'`, stmt.line, stmt.column);
        }
        // Get or create method map for this struct
        if (!this.structMethods.has(stmt.structName)) {
            this.structMethods.set(stmt.structName, new Map());
        }
        const methods = this.structMethods.get(stmt.structName);
        // Check each method
        for (const method of stmt.methods) {
            const paramTypes = [];
            this.env.enterScope();
            // If method has self, add it to scope
            if (method.hasSelf) {
                this.env.define('self', structType, method.selfMutable);
            }
            // Add parameters to scope
            for (const param of method.params) {
                if (!param.type) {
                    throw new TypeError(`Parameter '${param.name}' must have a type annotation`, method.line, method.column);
                }
                const paramType = this.resolveTypeAnnotation(param.type);
                paramTypes.push(paramType);
                this.env.define(param.name, paramType, param.mutable);
            }
            // Check method body
            for (const bodyStmt of method.body.statements) {
                this.checkStatement(bodyStmt);
            }
            this.env.exitScope();
            // Register method type
            const returnType = method.returnType
                ? this.resolveTypeAnnotation(method.returnType)
                : (0, types_1.primitiveType)('void');
            const methodType = (0, types_1.functionType)(paramTypes, returnType);
            methods.set(method.name, methodType);
        }
    }
    /**
     * Get method type for a struct
     */
    getMethodType(structName, methodName) {
        const methods = this.structMethods.get(structName);
        if (!methods)
            return undefined;
        return methods.get(methodName);
    }
    /**
     * Get the type of an exported symbol
     */
    getExportType(exportInfo) {
        const decl = exportInfo.declaration;
        switch (exportInfo.kind) {
            case 'function': {
                const funcDecl = decl;
                const paramTypes = funcDecl.params.map(p => {
                    if (!p.type) {
                        throw new Error(`Parameter '${p.name}' must have a type annotation`);
                    }
                    return this.resolveTypeAnnotation(p.type);
                });
                const returnType = funcDecl.returnType
                    ? this.resolveTypeAnnotation(funcDecl.returnType)
                    : (0, types_1.primitiveType)('void');
                return (0, types_1.functionType)(paramTypes, returnType);
            }
            case 'struct': {
                const structDecl = decl;
                const structType = this.registry.lookup(structDecl.name);
                if (structType) {
                    return structType;
                }
                // If not in registry, collect it now
                this.collectStructType(structDecl);
                return this.registry.lookup(structDecl.name);
            }
            case 'enum': {
                const enumDecl = decl;
                const enumType = this.registry.lookup(enumDecl.name);
                if (enumType) {
                    return enumType;
                }
                // If not in registry, collect it now
                this.collectEnumType(enumDecl);
                return this.registry.lookup(enumDecl.name);
            }
            case 'type': {
                const typeDecl = decl;
                return this.resolveTypeAnnotation(typeDecl.type);
            }
            case 'variable': {
                const letStmt = decl;
                if (letStmt.typeAnnotation) {
                    return this.resolveTypeAnnotation(letStmt.typeAnnotation);
                }
                if (letStmt.initializer) {
                    return this.checkExpression(letStmt.initializer);
                }
                throw new Error(`Variable '${letStmt.name}' must have a type annotation or initializer`);
            }
            default:
                throw new Error(`Unknown export kind: ${exportInfo.kind}`);
        }
    }
}
exports.TypeChecker = TypeChecker;
//# sourceMappingURL=typechecker.js.map