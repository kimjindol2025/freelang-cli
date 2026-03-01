"use strict";
/**
 * FreeLang Interpreter
 *
 * Executes FreeLang AST nodes and produces runtime values.
 * Assumes type checking has already passed (no type errors at runtime).
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.Interpreter = exports.RuntimeError = void 0;
const values_1 = require("./values");
const loader_1 = require("../modules/loader");
// Runtime environment for variable bindings
class RuntimeEnvironment {
    constructor() {
        this.scopes = [new Map()];
    }
    enterScope() {
        this.scopes.push(new Map());
    }
    exitScope() {
        if (this.scopes.length <= 1) {
            throw new Error('Cannot exit global scope');
        }
        this.scopes.pop();
    }
    define(name, value) {
        const currentScope = this.scopes[this.scopes.length - 1];
        currentScope.set(name, value);
    }
    set(name, value) {
        for (let i = this.scopes.length - 1; i >= 0; i--) {
            const scope = this.scopes[i];
            if (scope.has(name)) {
                scope.set(name, value);
                return;
            }
        }
        throw new Error(`Variable '${name}' not found`);
    }
    get(name) {
        for (let i = this.scopes.length - 1; i >= 0; i--) {
            const scope = this.scopes[i];
            if (scope.has(name)) {
                return scope.get(name);
            }
        }
        throw new Error(`Variable '${name}' not found`);
    }
    has(name) {
        for (let i = this.scopes.length - 1; i >= 0; i--) {
            if (this.scopes[i].has(name)) {
                return true;
            }
        }
        return false;
    }
    // Capture current scope for closures
    captureScope() {
        const captured = new Map();
        for (const scope of this.scopes) {
            for (const [name, value] of scope.entries()) {
                if (!captured.has(name)) {
                    captured.set(name, value);
                }
            }
        }
        return captured;
    }
}
// Control flow signals
class ReturnSignal {
    constructor(value) {
        this.value = value;
    }
}
class BreakSignal {
}
class ContinueSignal {
}
class RuntimeError extends Error {
    constructor(message, line, column) {
        super(message);
        this.line = line;
        this.column = column;
        this.name = 'RuntimeError';
    }
}
exports.RuntimeError = RuntimeError;
class Interpreter {
    constructor(moduleLoader) {
        this.env = new RuntimeEnvironment();
        this.structDefinitions = new Map();
        this.structMethods = new Map();
        this.enumDefinitions = new Map();
        this.moduleLoader = moduleLoader || new loader_1.ModuleLoader();
        this.moduleEnvironments = new Map();
        this.registerBuiltins();
    }
    /**
     * Set the current file path for module resolution
     */
    setCurrentFile(filePath) {
        this.currentFilePath = filePath;
    }
    registerBuiltins() {
        // print(str: string) -> void
        this.env.define('print', (0, values_1.builtinValue)('print', (arg) => {
            if (arg.kind !== 'StringValue') {
                throw new RuntimeError('print() requires a string argument');
            }
            console.log(arg.value);
            return (0, values_1.voidValue)();
        }));
        // println(value: any) -> void - prints any value with newline
        this.env.define('println', (0, values_1.builtinValue)('println', (...args) => {
            const output = args.map(values_1.valueToString).join(' ');
            console.log(output);
            return (0, values_1.voidValue)();
        }));
        // len(value: string | array) -> number
        this.env.define('len', (0, values_1.builtinValue)('len', (arg) => {
            if (arg.kind === 'StringValue') {
                return (0, values_1.numberValue)(arg.value.length);
            }
            if (arg.kind === 'ArrayValue') {
                return (0, values_1.numberValue)(arg.elements.length);
            }
            throw new RuntimeError('len() requires a string or array argument');
        }));
        // char_at(str: string, index: number) -> char
        this.env.define('char_at', (0, values_1.builtinValue)('char_at', (str, index) => {
            if (str.kind !== 'StringValue') {
                throw new RuntimeError('char_at() first argument must be a string');
            }
            if (index.kind !== 'NumberValue') {
                throw new RuntimeError('char_at() second argument must be a number');
            }
            const s = str.value;
            const i = index.value;
            if (i < 0 || i >= s.length) {
                throw new RuntimeError(`Index ${i} out of bounds for string of length ${s.length}`);
            }
            return (0, values_1.charValue)(s[i]);
        }));
        // to_string(value: any) -> string
        this.env.define('to_string', (0, values_1.builtinValue)('to_string', (arg) => {
            return (0, values_1.stringValue)((0, values_1.valueToString)(arg));
        }));
        // push(array: T[], element: T) -> void - mutates array
        this.env.define('push', (0, values_1.builtinValue)('push', (arr, elem) => {
            if (arr.kind !== 'ArrayValue') {
                throw new RuntimeError('push() first argument must be an array');
            }
            arr.elements.push(elem);
            return (0, values_1.voidValue)();
        }));
        // pop(array: T[]) -> T - mutates array and returns removed element
        this.env.define('pop', (0, values_1.builtinValue)('pop', (arr) => {
            if (arr.kind !== 'ArrayValue') {
                throw new RuntimeError('pop() argument must be an array');
            }
            const elements = arr.elements;
            if (elements.length === 0) {
                throw new RuntimeError('pop() on empty array');
            }
            return elements.pop();
        }));
        // exit(code: number) -> never
        this.env.define('exit', (0, values_1.builtinValue)('exit', (code) => {
            const exitCode = code.kind === 'NumberValue' ? code.value : 0;
            process.exit(exitCode);
        }));
        // starts_with(str: string, prefix: string) -> bool
        this.env.define('starts_with', (0, values_1.builtinValue)('starts_with', (str, prefix) => {
            if (str.kind !== 'StringValue' || prefix.kind !== 'StringValue') {
                throw new RuntimeError('starts_with() requires string arguments');
            }
            return (0, values_1.boolValue)(str.value.startsWith(prefix.value));
        }));
        // ends_with(str: string, suffix: string) -> bool
        this.env.define('ends_with', (0, values_1.builtinValue)('ends_with', (str, suffix) => {
            if (str.kind !== 'StringValue' || suffix.kind !== 'StringValue') {
                throw new RuntimeError('ends_with() requires string arguments');
            }
            return (0, values_1.boolValue)(str.value.endsWith(suffix.value));
        }));
        // read_file(path: string) -> string
        this.env.define('read_file', (0, values_1.builtinValue)('read_file', (path) => {
            if (path.kind !== 'StringValue') {
                throw new RuntimeError('read_file() requires a string path');
            }
            try {
                const fs = require('fs');
                const content = fs.readFileSync(path.value, 'utf-8');
                return (0, values_1.stringValue)(content);
            }
            catch (e) {
                throw new RuntimeError(`Failed to read file: ${e.message}`);
            }
        }));
        // write_file(path: string, content: string) -> void
        this.env.define('write_file', (0, values_1.builtinValue)('write_file', (path, content) => {
            if (path.kind !== 'StringValue' || content.kind !== 'StringValue') {
                throw new RuntimeError('write_file() requires string arguments');
            }
            try {
                const fs = require('fs');
                fs.writeFileSync(path.value, content.value, 'utf-8');
                return (0, values_1.voidValue)();
            }
            catch (e) {
                throw new RuntimeError(`Failed to write file: ${e.message}`);
            }
        }));
        // file_exists(path: string) -> bool
        this.env.define('file_exists', (0, values_1.builtinValue)('file_exists', (path) => {
            if (path.kind !== 'StringValue') {
                throw new RuntimeError('file_exists() requires a string path');
            }
            try {
                const fs = require('fs');
                return (0, values_1.boolValue)(fs.existsSync(path.value));
            }
            catch (e) {
                return (0, values_1.boolValue)(false);
            }
        }));
        // get_args() -> string[]
        this.env.define('get_args', (0, values_1.builtinValue)('get_args', () => {
            // Return command line arguments (skip node and script path)
            const args = process.argv.slice(2);
            return (0, values_1.arrayValue)(args.map(arg => (0, values_1.stringValue)(arg)));
        }));
        // read_line() -> string (reads from stdin)
        this.env.define('read_line', (0, values_1.builtinValue)('read_line', () => {
            // Synchronous readline for REPL-style input
            try {
                const readline = require('readline');
                const fs = require('fs');
                const buffer = Buffer.alloc(1024);
                let input = '';
                // Read synchronously from stdin
                const fd = fs.openSync('/dev/stdin', 'r');
                const bytesRead = fs.readSync(fd, buffer, 0, 1024, null);
                fs.closeSync(fd);
                input = buffer.toString('utf-8', 0, bytesRead).replace(/\n$/, '');
                return (0, values_1.stringValue)(input);
            }
            catch (e) {
                return (0, values_1.stringValue)('');
            }
        }));
        // clear_screen() -> void
        this.env.define('clear_screen', (0, values_1.builtinValue)('clear_screen', () => {
            console.clear();
            return (0, values_1.voidValue)();
        }));
        // type_of(value: any) -> string
        this.env.define('type_of', (0, values_1.builtinValue)('type_of', (val) => {
            switch (val.kind) {
                case 'NumberValue': return (0, values_1.stringValue)('number');
                case 'StringValue': return (0, values_1.stringValue)('string');
                case 'BoolValue': return (0, values_1.stringValue)('bool');
                case 'CharValue': return (0, values_1.stringValue)('char');
                case 'ArrayValue': return (0, values_1.stringValue)('array');
                case 'StructValue': return (0, values_1.stringValue)(val.structName);
                case 'FunctionValue': return (0, values_1.stringValue)('function');
                case 'VoidValue': return (0, values_1.stringValue)('void');
                case 'OptionValue': return (0, values_1.stringValue)('Option');
                case 'ResultValue': return (0, values_1.stringValue)('Result');
                case 'RangeValue': return (0, values_1.stringValue)('Range');
                default: return (0, values_1.stringValue)('unknown');
            }
        }));
        // panic(message: string) -> never
        this.env.define('panic', (0, values_1.builtinValue)('panic', (msg) => {
            const message = msg.kind === 'StringValue' ? msg.value : (0, values_1.valueToString)(msg);
            throw new RuntimeError(`PANIC: ${message}`);
        }));
        // assert(condition: bool, message: string) -> void
        this.env.define('assert', (0, values_1.builtinValue)('assert', (cond, msg) => {
            if (cond.kind !== 'BoolValue') {
                throw new RuntimeError('assert() first argument must be a boolean');
            }
            if (!cond.value) {
                const message = msg && msg.kind === 'StringValue' ? msg.value : 'Assertion failed';
                throw new RuntimeError(`ASSERTION FAILED: ${message}`);
            }
            return (0, values_1.voidValue)();
        }));
        // floor(n: number) -> number
        this.env.define('floor', (0, values_1.builtinValue)('floor', (n) => {
            if (n.kind !== 'NumberValue') {
                throw new RuntimeError('floor() requires a number');
            }
            return (0, values_1.numberValue)(Math.floor(n.value));
        }));
        // ceil(n: number) -> number
        this.env.define('ceil', (0, values_1.builtinValue)('ceil', (n) => {
            if (n.kind !== 'NumberValue') {
                throw new RuntimeError('ceil() requires a number');
            }
            return (0, values_1.numberValue)(Math.ceil(n.value));
        }));
        // abs(n: number) -> number
        this.env.define('abs', (0, values_1.builtinValue)('abs', (n) => {
            if (n.kind !== 'NumberValue') {
                throw new RuntimeError('abs() requires a number');
            }
            return (0, values_1.numberValue)(Math.abs(n.value));
        }));
        // min(a: number, b: number) -> number
        this.env.define('min', (0, values_1.builtinValue)('min', (a, b) => {
            if (a.kind !== 'NumberValue' || b.kind !== 'NumberValue') {
                throw new RuntimeError('min() requires numbers');
            }
            return (0, values_1.numberValue)(Math.min(a.value, b.value));
        }));
        // max(a: number, b: number) -> number
        this.env.define('max', (0, values_1.builtinValue)('max', (a, b) => {
            if (a.kind !== 'NumberValue' || b.kind !== 'NumberValue') {
                throw new RuntimeError('max() requires numbers');
            }
            return (0, values_1.numberValue)(Math.max(a.value, b.value));
        }));
        // Option/Result constructors and utilities
        // Some(value) -> Option<T>
        this.env.define('Some', (0, values_1.builtinValue)('Some', (val) => {
            return (0, values_1.someValue)(val);
        }));
        // None() -> Option<T>
        this.env.define('None', (0, values_1.builtinValue)('None', () => {
            return (0, values_1.noneValue)();
        }));
        // Ok(value) -> Result<T, E>
        this.env.define('Ok', (0, values_1.builtinValue)('Ok', (val) => {
            return (0, values_1.okValue)(val);
        }));
        // Err(error) -> Result<T, E>
        this.env.define('Err', (0, values_1.builtinValue)('Err', (err) => {
            return (0, values_1.errValue)(err);
        }));
        // is_some(option: Option<T>) -> bool
        this.env.define('is_some', (0, values_1.builtinValue)('is_some', (opt) => {
            if (opt.kind !== 'OptionValue') {
                throw new RuntimeError('is_some() requires an Option value');
            }
            return (0, values_1.boolValue)(opt.isSome);
        }));
        // is_none(option: Option<T>) -> bool
        this.env.define('is_none', (0, values_1.builtinValue)('is_none', (opt) => {
            if (opt.kind !== 'OptionValue') {
                throw new RuntimeError('is_none() requires an Option value');
            }
            return (0, values_1.boolValue)(!opt.isSome);
        }));
        // is_ok(result: Result<T, E>) -> bool
        this.env.define('is_ok', (0, values_1.builtinValue)('is_ok', (res) => {
            if (res.kind !== 'ResultValue') {
                throw new RuntimeError('is_ok() requires a Result value');
            }
            return (0, values_1.boolValue)(res.isOk);
        }));
        // is_err(result: Result<T, E>) -> bool
        this.env.define('is_err', (0, values_1.builtinValue)('is_err', (res) => {
            if (res.kind !== 'ResultValue') {
                throw new RuntimeError('is_err() requires a Result value');
            }
            return (0, values_1.boolValue)(!res.isOk);
        }));
        // unwrap(option_or_result) -> value (panics if None or Err)
        this.env.define('unwrap', (0, values_1.builtinValue)('unwrap', (val) => {
            if (val.kind === 'OptionValue') {
                const opt = val;
                if (!opt.isSome) {
                    throw new RuntimeError('unwrap() called on None');
                }
                return opt.value;
            }
            if (val.kind === 'ResultValue') {
                const res = val;
                if (!res.isOk) {
                    throw new RuntimeError(`unwrap() called on Err: ${(0, values_1.valueToString)(res.error)}`);
                }
                return res.value;
            }
            throw new RuntimeError('unwrap() requires an Option or Result value');
        }));
        // unwrap_or(option: Option<T>, default: T) -> T
        this.env.define('unwrap_or', (0, values_1.builtinValue)('unwrap_or', (opt, defaultVal) => {
            if (opt.kind !== 'OptionValue') {
                throw new RuntimeError('unwrap_or() first argument must be an Option');
            }
            const option = opt;
            return option.isSome ? option.value : defaultVal;
        }));
        // unwrap_err(result: Result<T, E>) -> E (panics if Ok)
        this.env.define('unwrap_err', (0, values_1.builtinValue)('unwrap_err', (res) => {
            if (res.kind !== 'ResultValue') {
                throw new RuntimeError('unwrap_err() requires a Result value');
            }
            const result = res;
            if (result.isOk) {
                throw new RuntimeError('unwrap_err() called on Ok');
            }
            return result.error;
        }));
        // map_option(option: Option<T>, fn: (T) -> U) -> Option<U>
        this.env.define('map_option', (0, values_1.builtinValue)('map_option', (opt, fn) => {
            if (opt.kind !== 'OptionValue') {
                throw new RuntimeError('map_option() first argument must be an Option');
            }
            if (fn.kind !== 'FunctionValue' && fn.kind !== 'BuiltinValue') {
                throw new RuntimeError('map_option() second argument must be a function');
            }
            const option = opt;
            if (!option.isSome) {
                return (0, values_1.noneValue)();
            }
            let mapped;
            if (fn.kind === 'FunctionValue') {
                mapped = this.callFunction(fn, [option.value]);
            }
            else {
                mapped = fn.implementation(option.value);
            }
            return (0, values_1.someValue)(mapped);
        }));
        // map_result(result: Result<T, E>, fn: (T) -> U) -> Result<U, E>
        this.env.define('map_result', (0, values_1.builtinValue)('map_result', (res, fn) => {
            if (res.kind !== 'ResultValue') {
                throw new RuntimeError('map_result() first argument must be a Result');
            }
            if (fn.kind !== 'FunctionValue' && fn.kind !== 'BuiltinValue') {
                throw new RuntimeError('map_result() second argument must be a function');
            }
            const result = res;
            if (!result.isOk) {
                return (0, values_1.errValue)(result.error);
            }
            let mapped;
            if (fn.kind === 'FunctionValue') {
                mapped = this.callFunction(fn, [result.value]);
            }
            else {
                mapped = fn.implementation(result.value);
            }
            return (0, values_1.okValue)(mapped);
        }));
    }
    // Main entry point
    interpret(program) {
        for (const statement of program.statements) {
            this.executeStatement(statement);
        }
    }
    // Execute a single statement
    executeStatement(stmt) {
        switch (stmt.stmtKind) {
            case 'LetStatement':
                this.executeLetStatement(stmt);
                break;
            case 'FunctionDeclaration':
                this.executeFunctionDeclaration(stmt);
                break;
            case 'StructDeclaration':
                this.executeStructDeclaration(stmt);
                break;
            case 'ExpressionStatement':
                this.evaluateExpression(stmt.expression);
                break;
            case 'IfStatement':
                this.executeIfStatement(stmt);
                break;
            case 'WhileStatement':
                this.executeWhileStatement(stmt);
                break;
            case 'ForStatement':
                this.executeForStatement(stmt);
                break;
            case 'ReturnStatement':
                this.executeReturnStatement(stmt);
                break;
            case 'BreakStatement':
                throw new BreakSignal();
            case 'ContinueStatement':
                throw new ContinueSignal();
            case 'BlockStatement':
                this.executeBlockStatement(stmt);
                break;
            case 'ImportStatement':
                this.executeImportStatement(stmt);
                break;
            case 'ExportStatement':
                this.executeExportStatement(stmt);
                break;
            case 'EnumDeclaration': {
                // Store enum definition for variant access
                const enumDecl = stmt;
                this.enumDefinitions.set(enumDecl.name, enumDecl);
                // Also bind the enum name to the environment as a placeholder
                // (the actual variant access is handled via enumDefinitions)
                this.env.define(enumDecl.name, (0, values_1.structValue)(enumDecl.name, new Map()));
                break;
            }
            case 'TypeDeclaration':
                // Type declarations don't produce runtime values
                break;
            case 'ImplDeclaration':
                this.executeImplDeclaration(stmt);
                break;
            default:
                throw new RuntimeError(`Unknown statement type: ${stmt.stmtKind}`);
        }
    }
    executeLetStatement(stmt) {
        let value;
        if (stmt.initializer) {
            value = this.evaluateExpression(stmt.initializer);
        }
        else {
            // Type checker ensures this has a type annotation
            // Initialize with default value
            throw new RuntimeError('Uninitialized variables should have been caught by type checker');
        }
        this.env.define(stmt.name, value);
    }
    executeFunctionDeclaration(stmt) {
        const closure = this.env.captureScope();
        const funcValue = (0, values_1.functionValue)(stmt.name, stmt.params.map(p => p.name), stmt.body, closure);
        this.env.define(stmt.name, funcValue);
    }
    executeStructDeclaration(stmt) {
        this.structDefinitions.set(stmt.name, stmt);
        // Also bind the struct name to the environment as a placeholder
        // (the actual struct instantiation is handled elsewhere)
        this.env.define(stmt.name, (0, values_1.structValue)(stmt.name, new Map()));
    }
    executeImplDeclaration(stmt) {
        // Get or create method map for this struct
        if (!this.structMethods.has(stmt.structName)) {
            this.structMethods.set(stmt.structName, new Map());
        }
        const methods = this.structMethods.get(stmt.structName);
        // Register each method
        for (const method of stmt.methods) {
            methods.set(method.name, method);
        }
    }
    executeIfStatement(stmt) {
        const condition = this.evaluateExpression(stmt.condition);
        if (condition.kind !== 'BoolValue') {
            throw new RuntimeError('If condition must be boolean');
        }
        if (condition.value) {
            this.executeStatement(stmt.thenBranch);
        }
        else if (stmt.elseBranch) {
            this.executeStatement(stmt.elseBranch);
        }
    }
    executeWhileStatement(stmt) {
        try {
            while (true) {
                const condition = this.evaluateExpression(stmt.condition);
                if (condition.kind !== 'BoolValue') {
                    throw new RuntimeError('While condition must be boolean');
                }
                if (!condition.value)
                    break;
                try {
                    this.executeStatement(stmt.body);
                }
                catch (e) {
                    if (e instanceof ContinueSignal) {
                        continue;
                    }
                    throw e;
                }
            }
        }
        catch (e) {
            if (e instanceof BreakSignal) {
                return;
            }
            throw e;
        }
    }
    executeForStatement(stmt) {
        const iterVal = this.evaluateExpression(stmt.iterable);
        this.env.enterScope();
        try {
            if (iterVal.kind === 'RangeValue') {
                // Iterate over range
                const range = iterVal;
                for (let i = range.start; i < range.end; i++) {
                    this.env.define(stmt.variable, (0, values_1.numberValue)(i));
                    try {
                        this.executeStatement(stmt.body);
                    }
                    catch (e) {
                        if (e instanceof ContinueSignal) {
                            continue;
                        }
                        else if (e instanceof BreakSignal) {
                            break;
                        }
                        throw e;
                    }
                }
            }
            else if (iterVal.kind === 'ArrayValue') {
                // Iterate over array
                const arr = iterVal;
                for (const elem of arr.elements) {
                    this.env.define(stmt.variable, elem);
                    try {
                        this.executeStatement(stmt.body);
                    }
                    catch (e) {
                        if (e instanceof ContinueSignal) {
                            continue;
                        }
                        else if (e instanceof BreakSignal) {
                            break;
                        }
                        throw e;
                    }
                }
            }
            else if (iterVal.kind === 'StringValue') {
                // Iterate over string characters
                const str = iterVal.value;
                for (const ch of str) {
                    this.env.define(stmt.variable, (0, values_1.charValue)(ch));
                    try {
                        this.executeStatement(stmt.body);
                    }
                    catch (e) {
                        if (e instanceof ContinueSignal) {
                            continue;
                        }
                        else if (e instanceof BreakSignal) {
                            break;
                        }
                        throw e;
                    }
                }
            }
            else {
                throw new RuntimeError('For loop requires a range, array, or string expression');
            }
        }
        finally {
            this.env.exitScope();
        }
    }
    executeReturnStatement(stmt) {
        const value = stmt.value ? this.evaluateExpression(stmt.value) : (0, values_1.voidValue)();
        throw new ReturnSignal(value);
    }
    executeBlockStatement(stmt) {
        this.env.enterScope();
        try {
            for (const statement of stmt.statements) {
                this.executeStatement(statement);
            }
        }
        finally {
            this.env.exitScope();
        }
    }
    // Evaluate an expression
    evaluateExpression(expr) {
        switch (expr.exprKind) {
            case 'NumberLiteral':
                return (0, values_1.numberValue)(expr.value);
            case 'StringLiteral':
                return (0, values_1.stringValue)(expr.value);
            case 'CharLiteral':
                return (0, values_1.charValue)(expr.value);
            case 'BooleanLiteral':
                return (0, values_1.boolValue)(expr.value);
            case 'Identifier':
                return this.env.get(expr.name);
            case 'BinaryExpression':
                return this.evaluateBinaryExpression(expr);
            case 'UnaryExpression':
                return this.evaluateUnaryExpression(expr);
            case 'CallExpression':
                return this.evaluateCallExpression(expr);
            case 'MemberExpression':
                return this.evaluateMemberExpression(expr);
            case 'ArrayLiteral':
                return this.evaluateArrayLiteral(expr);
            case 'TupleLiteral':
                return this.evaluateTupleLiteral(expr);
            case 'ObjectLiteral':
                return this.evaluateObjectLiteral(expr);
            case 'RangeExpression':
                return this.evaluateRangeExpression(expr);
            case 'StaticMethodExpression':
                return this.evaluateStaticMethodExpression(expr);
            case 'UnitLiteral':
                return (0, values_1.voidValue)();
            case 'MatchExpression':
                return this.evaluateMatchExpression(expr);
            case 'IfExpression':
                return this.evaluateIfExpression(expr);
            default:
                throw new RuntimeError(`Unknown expression type: ${expr.exprKind}`);
        }
    }
    evaluateBinaryExpression(expr) {
        const left = this.evaluateExpression(expr.left);
        const right = this.evaluateExpression(expr.right);
        // String concatenation
        if (expr.operator === '+' && left.kind === 'StringValue' && right.kind === 'StringValue') {
            return (0, values_1.stringValue)(left.value + right.value);
        }
        // Arithmetic operators
        if (['+', '-', '*', '/', '%'].includes(expr.operator)) {
            if (left.kind !== 'NumberValue' || right.kind !== 'NumberValue') {
                throw new RuntimeError(`Arithmetic requires numbers`);
            }
            const l = left.value;
            const r = right.value;
            switch (expr.operator) {
                case '+': return (0, values_1.numberValue)(l + r);
                case '-': return (0, values_1.numberValue)(l - r);
                case '*': return (0, values_1.numberValue)(l * r);
                case '/': {
                    if (r === 0) {
                        throw new RuntimeError('Division by zero');
                    }
                    return (0, values_1.numberValue)(l / r);
                }
                case '%': return (0, values_1.numberValue)(l % r);
            }
        }
        // Comparison operators
        if (['==', '!=', '<', '<=', '>', '>='].includes(expr.operator)) {
            if (expr.operator === '==' || expr.operator === '!=') {
                const equal = (0, values_1.valueEquals)(left, right);
                return (0, values_1.boolValue)(expr.operator === '==' ? equal : !equal);
            }
            // Relational operators require numbers
            if (left.kind !== 'NumberValue' || right.kind !== 'NumberValue') {
                throw new RuntimeError(`Comparison requires numbers`);
            }
            const l = left.value;
            const r = right.value;
            switch (expr.operator) {
                case '<': return (0, values_1.boolValue)(l < r);
                case '<=': return (0, values_1.boolValue)(l <= r);
                case '>': return (0, values_1.boolValue)(l > r);
                case '>=': return (0, values_1.boolValue)(l >= r);
            }
        }
        // Logical operators
        if (['&&', '||'].includes(expr.operator)) {
            if (left.kind !== 'BoolValue' || right.kind !== 'BoolValue') {
                throw new RuntimeError(`Logical operators require booleans`);
            }
            const l = left.value;
            const r = right.value;
            switch (expr.operator) {
                case '&&': return (0, values_1.boolValue)(l && r);
                case '||': return (0, values_1.boolValue)(l || r);
            }
        }
        // Assignment operator
        if (expr.operator === '=') {
            if (expr.left.exprKind === 'Identifier') {
                this.env.set(expr.left.name, right);
                return right;
            }
            throw new RuntimeError('Invalid assignment target');
        }
        throw new RuntimeError(`Unknown operator: ${expr.operator}`);
    }
    evaluateUnaryExpression(expr) {
        const operand = this.evaluateExpression(expr.operand);
        switch (expr.operator) {
            case '-':
                if (operand.kind !== 'NumberValue') {
                    throw new RuntimeError('Unary minus requires a number');
                }
                return (0, values_1.numberValue)(-operand.value);
            case '!':
                if (operand.kind !== 'BoolValue') {
                    throw new RuntimeError('Unary not requires a boolean');
                }
                return (0, values_1.boolValue)(!operand.value);
            default:
                throw new RuntimeError(`Unknown unary operator: ${expr.operator}`);
        }
    }
    evaluateCallExpression(expr) {
        // Check for static method call: Type::method()
        if (expr.callee.exprKind === 'StaticMethodExpression') {
            const staticExpr = expr.callee;
            const { typeName, methodName } = staticExpr;
            // Look up static method in structMethods
            const methods = this.structMethods.get(typeName);
            if (methods && methods.has(methodName)) {
                const method = methods.get(methodName);
                // Static methods don't have a self parameter
                if (method.hasSelf) {
                    throw new RuntimeError(`Cannot call instance method '${methodName}' without an instance`);
                }
                // Execute as static method (no self binding)
                return this.executeStaticMethod(method, expr.args);
            }
            throw new RuntimeError(`Static method '${methodName}' not found on type '${typeName}'`);
        }
        // Check for method call: obj.method()
        if (expr.callee.exprKind === 'MemberExpression') {
            const memberExpr = expr.callee;
            const object = this.evaluateExpression(memberExpr.object);
            const methodName = !memberExpr.computed ? memberExpr.property.name : '';
            // Built-in methods on String
            if (object.kind === 'StringValue' && !memberExpr.computed) {
                const str = object.value;
                const args = expr.args.map(arg => this.evaluateExpression(arg));
                switch (methodName) {
                    case 'len':
                        return (0, values_1.numberValue)(str.length);
                    case 'char_at': {
                        if (args.length !== 1 || args[0].kind !== 'NumberValue') {
                            throw new RuntimeError('char_at() expects a number argument');
                        }
                        const idx = args[0].value;
                        if (idx < 0 || idx >= str.length) {
                            throw new RuntimeError(`Index ${idx} out of bounds`);
                        }
                        return (0, values_1.charValue)(str[idx]);
                    }
                    case 'substring': {
                        if (args.length < 1 || args.length > 2) {
                            throw new RuntimeError('substring() expects 1 or 2 arguments');
                        }
                        const start = args[0].value;
                        const end = args.length === 2 ? args[1].value : str.length;
                        return (0, values_1.stringValue)(str.substring(start, end));
                    }
                    case 'to_string':
                        return (0, values_1.stringValue)(str);
                    case 'concat': {
                        if (args.length !== 1 || args[0].kind !== 'StringValue') {
                            throw new RuntimeError('concat() expects a string argument');
                        }
                        return (0, values_1.stringValue)(str + args[0].value);
                    }
                    case 'starts_with': {
                        if (args.length !== 1 || args[0].kind !== 'StringValue') {
                            throw new RuntimeError('starts_with() expects a string argument');
                        }
                        return (0, values_1.boolValue)(str.startsWith(args[0].value));
                    }
                    case 'ends_with': {
                        if (args.length !== 1 || args[0].kind !== 'StringValue') {
                            throw new RuntimeError('ends_with() expects a string argument');
                        }
                        return (0, values_1.boolValue)(str.endsWith(args[0].value));
                    }
                    default:
                        throw new RuntimeError(`Method '${methodName}' not found on string`);
                }
            }
            // Built-in methods on Array
            if (object.kind === 'ArrayValue' && !memberExpr.computed) {
                const arr = object;
                const args = expr.args.map(arg => this.evaluateExpression(arg));
                switch (methodName) {
                    case 'len':
                        return (0, values_1.numberValue)(arr.elements.length);
                    case 'push':
                        if (args.length !== 1) {
                            throw new RuntimeError('push() expects 1 argument');
                        }
                        arr.elements.push(args[0]);
                        return (0, values_1.voidValue)();
                    case 'pop':
                        if (arr.elements.length === 0) {
                            throw new RuntimeError('pop() on empty array');
                        }
                        return arr.elements.pop();
                    case 'get': {
                        if (args.length !== 1 || args[0].kind !== 'NumberValue') {
                            throw new RuntimeError('get() expects a number argument');
                        }
                        const idx = args[0].value;
                        if (idx < 0 || idx >= arr.elements.length) {
                            throw new RuntimeError(`Index ${idx} out of bounds`);
                        }
                        return arr.elements[idx];
                    }
                    default:
                        throw new RuntimeError(`Method '${methodName}' not found on array`);
                }
            }
            // Built-in methods on Char
            if (object.kind === 'CharValue' && !memberExpr.computed) {
                const ch = object.value;
                switch (methodName) {
                    case 'to_string':
                        return (0, values_1.stringValue)(ch);
                    case 'to_number':
                        return (0, values_1.numberValue)(ch.charCodeAt(0));
                    default:
                        throw new RuntimeError(`Method '${methodName}' not found on char`);
                }
            }
            // Built-in methods on Number
            if (object.kind === 'NumberValue' && !memberExpr.computed) {
                const num = object.value;
                switch (methodName) {
                    case 'to_string':
                        return (0, values_1.stringValue)(num.toString());
                    case 'to_char':
                        return (0, values_1.charValue)(String.fromCharCode(num));
                    default:
                        throw new RuntimeError(`Method '${methodName}' not found on number`);
                }
            }
            // Built-in methods on Option
            if (object.kind === 'OptionValue' && !memberExpr.computed) {
                const opt = object;
                const args = expr.args.map(arg => this.evaluateExpression(arg));
                switch (methodName) {
                    case 'is_some':
                        return (0, values_1.boolValue)(opt.isSome);
                    case 'is_none':
                        return (0, values_1.boolValue)(!opt.isSome);
                    case 'unwrap':
                        if (!opt.isSome) {
                            throw new RuntimeError('unwrap() called on None');
                        }
                        return opt.value;
                    case 'unwrap_or':
                        if (args.length !== 1) {
                            throw new RuntimeError('unwrap_or() expects 1 argument');
                        }
                        return opt.isSome ? opt.value : args[0];
                    case 'map': {
                        if (args.length !== 1) {
                            throw new RuntimeError('map() expects 1 argument');
                        }
                        const fn = args[0];
                        if (!opt.isSome) {
                            return (0, values_1.noneValue)();
                        }
                        let mapped;
                        if (fn.kind === 'FunctionValue') {
                            mapped = this.callFunction(fn, [opt.value]);
                        }
                        else if (fn.kind === 'BuiltinValue') {
                            mapped = fn.implementation(opt.value);
                        }
                        else {
                            throw new RuntimeError('map() argument must be a function');
                        }
                        return (0, values_1.someValue)(mapped);
                    }
                    default:
                        throw new RuntimeError(`Method '${methodName}' not found on Option`);
                }
            }
            // Built-in methods on Result
            if (object.kind === 'ResultValue' && !memberExpr.computed) {
                const res = object;
                const args = expr.args.map(arg => this.evaluateExpression(arg));
                switch (methodName) {
                    case 'is_ok':
                        return (0, values_1.boolValue)(res.isOk);
                    case 'is_err':
                        return (0, values_1.boolValue)(!res.isOk);
                    case 'unwrap':
                        if (!res.isOk) {
                            throw new RuntimeError(`unwrap() called on Err: ${(0, values_1.valueToString)(res.error)}`);
                        }
                        return res.value;
                    case 'unwrap_err':
                        if (res.isOk) {
                            throw new RuntimeError('unwrap_err() called on Ok');
                        }
                        return res.error;
                    case 'unwrap_or':
                        if (args.length !== 1) {
                            throw new RuntimeError('unwrap_or() expects 1 argument');
                        }
                        return res.isOk ? res.value : args[0];
                    case 'map': {
                        if (args.length !== 1) {
                            throw new RuntimeError('map() expects 1 argument');
                        }
                        const fn = args[0];
                        if (!res.isOk) {
                            return (0, values_1.errValue)(res.error);
                        }
                        let mapped;
                        if (fn.kind === 'FunctionValue') {
                            mapped = this.callFunction(fn, [res.value]);
                        }
                        else if (fn.kind === 'BuiltinValue') {
                            mapped = fn.implementation(res.value);
                        }
                        else {
                            throw new RuntimeError('map() argument must be a function');
                        }
                        return (0, values_1.okValue)(mapped);
                    }
                    case 'map_err': {
                        if (args.length !== 1) {
                            throw new RuntimeError('map_err() expects 1 argument');
                        }
                        const fn = args[0];
                        if (res.isOk) {
                            return (0, values_1.okValue)(res.value);
                        }
                        let mapped;
                        if (fn.kind === 'FunctionValue') {
                            mapped = this.callFunction(fn, [res.error]);
                        }
                        else if (fn.kind === 'BuiltinValue') {
                            mapped = fn.implementation(res.error);
                        }
                        else {
                            throw new RuntimeError('map_err() argument must be a function');
                        }
                        return (0, values_1.errValue)(mapped);
                    }
                    default:
                        throw new RuntimeError(`Method '${methodName}' not found on Result`);
                }
            }
            if (object.kind === 'StructValue') {
                const structVal = object;
                // Look up method
                const methods = this.structMethods.get(structVal.structName);
                if (methods && methods.has(methodName)) {
                    const method = methods.get(methodName);
                    return this.executeMethod(method, structVal, expr.args);
                }
                // Check if it's a field that's a function
                if (structVal.fields.has(methodName)) {
                    const fieldValue = structVal.fields.get(methodName);
                    if (fieldValue.kind === 'FunctionValue') {
                        const args = expr.args.map(arg => this.evaluateExpression(arg));
                        return this.callFunction(fieldValue, args);
                    }
                }
                throw new RuntimeError(`Method '${methodName}' not found on struct '${structVal.structName}'`);
            }
        }
        const callee = this.evaluateExpression(expr.callee);
        const args = expr.args.map(arg => this.evaluateExpression(arg));
        if (callee.kind === 'BuiltinValue') {
            return callee.implementation(...args);
        }
        if (callee.kind === 'FunctionValue') {
            return this.callFunction(callee, args);
        }
        throw new RuntimeError('Can only call functions');
    }
    callFunction(func, args) {
        if (args.length !== func.parameters.length) {
            throw new RuntimeError(`Function '${func.name}' expects ${func.parameters.length} arguments, got ${args.length}`);
        }
        // Create new environment with closure
        const savedEnv = this.env;
        this.env = new RuntimeEnvironment();
        // Restore closure
        for (const [name, value] of func.closure.entries()) {
            this.env.define(name, value);
        }
        // Bind parameters
        this.env.enterScope();
        for (let i = 0; i < func.parameters.length; i++) {
            this.env.define(func.parameters[i], args[i]);
        }
        try {
            this.executeStatement(func.body);
            // If no return statement, return void
            return (0, values_1.voidValue)();
        }
        catch (e) {
            if (e instanceof ReturnSignal) {
                return e.value;
            }
            throw e;
        }
        finally {
            this.env = savedEnv;
        }
    }
    executeMethod(method, self, argExprs) {
        const args = argExprs.map(arg => this.evaluateExpression(arg));
        // Check argument count
        if (args.length !== method.params.length) {
            throw new RuntimeError(`Method '${method.name}' expects ${method.params.length} arguments, got ${args.length}`);
        }
        // Create new environment
        const savedEnv = this.env;
        this.env = new RuntimeEnvironment();
        // Bind self if method has it
        if (method.hasSelf) {
            this.env.define('self', self);
        }
        // Bind parameters
        this.env.enterScope();
        for (let i = 0; i < method.params.length; i++) {
            this.env.define(method.params[i].name, args[i]);
        }
        try {
            this.executeStatement(method.body);
            return (0, values_1.voidValue)();
        }
        catch (e) {
            if (e instanceof ReturnSignal) {
                return e.value;
            }
            throw e;
        }
        finally {
            this.env = savedEnv;
        }
    }
    executeStaticMethod(method, argExprs) {
        const args = argExprs.map(arg => this.evaluateExpression(arg));
        // Check argument count
        if (args.length !== method.params.length) {
            throw new RuntimeError(`Static method '${method.name}' expects ${method.params.length} arguments, got ${args.length}`);
        }
        // Create new environment
        const savedEnv = this.env;
        this.env = new RuntimeEnvironment();
        // Bind parameters
        this.env.enterScope();
        for (let i = 0; i < method.params.length; i++) {
            this.env.define(method.params[i].name, args[i]);
        }
        // Copy struct definitions for object literal creation
        for (const [name, def] of this.structDefinitions) {
            // Make struct definitions available
        }
        try {
            this.executeStatement(method.body);
            return (0, values_1.voidValue)();
        }
        catch (e) {
            if (e instanceof ReturnSignal) {
                return e.value;
            }
            throw e;
        }
        finally {
            this.env = savedEnv;
        }
    }
    evaluateStaticMethodExpression(expr) {
        const { typeName, methodName } = expr;
        // First, check if it's an enum variant
        const enumDef = this.enumDefinitions.get(typeName);
        if (enumDef) {
            const variant = enumDef.variants.find(v => v.name === methodName);
            if (variant) {
                return (0, values_1.enumValue)(typeName, methodName);
            }
        }
        // Otherwise, check for static method
        const methods = this.structMethods.get(typeName);
        if (methods && methods.has(methodName)) {
            const method = methods.get(methodName);
            // Create a function value from the method
            return (0, values_1.functionValue)(`${typeName}::${methodName}`, method.params.map(p => p.name), method.body, new Map());
        }
        throw new RuntimeError(`Static method or variant '${methodName}' not found on type '${typeName}'`);
    }
    evaluateMatchExpression(expr) {
        const subject = this.evaluateExpression(expr.subject);
        for (const arm of expr.arms) {
            if (this.matchPattern(arm.pattern, subject)) {
                // Execute the arm body
                if ('stmtKind' in arm.body && arm.body.stmtKind === 'BlockStatement') {
                    this.env.enterScope();
                    try {
                        const statements = arm.body.statements;
                        let lastValue = (0, values_1.voidValue)();
                        for (let i = 0; i < statements.length; i++) {
                            const stmt = statements[i];
                            // If last statement is an expression statement, evaluate it as return value
                            if (i === statements.length - 1 && stmt.stmtKind === 'ExpressionStatement') {
                                lastValue = this.evaluateExpression(stmt.expression);
                            }
                            else {
                                this.executeStatement(stmt);
                            }
                        }
                        return lastValue;
                    }
                    catch (e) {
                        if (e instanceof ReturnSignal) {
                            return e.value;
                        }
                        throw e;
                    }
                    finally {
                        this.env.exitScope();
                    }
                }
                else {
                    return this.evaluateExpression(arm.body);
                }
            }
        }
        throw new RuntimeError(`No matching pattern found for value: ${(0, values_1.valueToString)(subject)}`);
    }
    matchPattern(pattern, value) {
        switch (pattern.kind) {
            case 'Wildcard':
                return true;
            case 'Identifier':
                // Bind value to identifier and match
                // For now, just match anything (like a wildcard)
                return true;
            case 'Literal': {
                const patternValue = this.evaluateExpression(pattern.value);
                return (0, values_1.valueEquals)(patternValue, value);
            }
            case 'Or': {
                // OR pattern: match if any sub-pattern matches
                for (const subPattern of pattern.patterns) {
                    if (this.matchPattern(subPattern, value)) {
                        return true;
                    }
                }
                return false;
            }
            default:
                return false;
        }
    }
    /**
     * Evaluate if expression (returns a value)
     */
    evaluateIfExpression(expr) {
        const condition = this.evaluateExpression(expr.condition);
        if (condition.kind !== 'BoolValue') {
            throw new RuntimeError('If condition must be boolean');
        }
        const branch = condition.value ? expr.thenBranch : expr.elseBranch;
        if ('stmtKind' in branch && branch.stmtKind === 'BlockStatement') {
            this.env.enterScope();
            try {
                const statements = branch.statements;
                let lastValue = (0, values_1.voidValue)();
                for (let i = 0; i < statements.length; i++) {
                    const stmt = statements[i];
                    // If last statement is an expression statement, return its value
                    if (i === statements.length - 1 && stmt.stmtKind === 'ExpressionStatement') {
                        lastValue = this.evaluateExpression(stmt.expression);
                    }
                    else {
                        this.executeStatement(stmt);
                    }
                }
                return lastValue;
            }
            finally {
                this.env.exitScope();
            }
        }
        else {
            // Single expression
            return this.evaluateExpression(branch);
        }
    }
    evaluateMemberExpression(expr) {
        const object = this.evaluateExpression(expr.object);
        if (expr.computed) {
            // Array indexing: arr[0]
            if (object.kind !== 'ArrayValue') {
                throw new RuntimeError('Can only index arrays');
            }
            const index = this.evaluateExpression(expr.property);
            if (index.kind !== 'NumberValue') {
                throw new RuntimeError('Array index must be a number');
            }
            const arr = object;
            const i = Math.floor(index.value);
            if (i < 0 || i >= arr.elements.length) {
                throw new RuntimeError(`Array index out of bounds: ${i}`);
            }
            return arr.elements[i];
        }
        else {
            // Struct field access: obj.field
            if (object.kind !== 'StructValue') {
                throw new RuntimeError('Can only access members of structs');
            }
            if (expr.property.exprKind !== 'Identifier') {
                throw new RuntimeError('Member name must be an identifier');
            }
            const structVal = object;
            const fieldName = expr.property.name;
            if (!structVal.fields.has(fieldName)) {
                throw new RuntimeError(`Struct '${structVal.structName}' has no field '${fieldName}'`);
            }
            return structVal.fields.get(fieldName);
        }
    }
    evaluateArrayLiteral(expr) {
        const elements = expr.elements.map(elem => this.evaluateExpression(elem));
        return (0, values_1.arrayValue)(elements);
    }
    evaluateTupleLiteral(expr) {
        const elements = expr.elements.map(elem => this.evaluateExpression(elem));
        return (0, values_1.tupleValue)(elements);
    }
    evaluateObjectLiteral(expr) {
        const fields = new Map();
        for (const prop of expr.properties) {
            const value = this.evaluateExpression(prop.value);
            fields.set(prop.key, value);
        }
        // If struct name is provided, use it
        if (expr.structName) {
            return (0, values_1.structValue)(expr.structName, fields);
        }
        // Try to infer struct name from fields
        const fieldNames = new Set(fields.keys());
        for (const [structName, structDecl] of this.structDefinitions) {
            const declFieldNames = new Set(structDecl.fields.map(f => f.name));
            // Check if all fields match
            if (fieldNames.size === declFieldNames.size) {
                let allMatch = true;
                for (const name of fieldNames) {
                    if (!declFieldNames.has(name)) {
                        allMatch = false;
                        break;
                    }
                }
                if (allMatch) {
                    return (0, values_1.structValue)(structName, fields);
                }
            }
        }
        // No matching struct found
        return (0, values_1.structValue)('AnonymousStruct', fields);
    }
    evaluateRangeExpression(expr) {
        const start = this.evaluateExpression(expr.start);
        const end = this.evaluateExpression(expr.end);
        if (start.kind !== 'NumberValue' || end.kind !== 'NumberValue') {
            throw new RuntimeError('Range bounds must be numbers');
        }
        const startNum = start.value;
        const endNum = end.value;
        return (0, values_1.rangeValue)(Math.floor(startNum), Math.floor(endNum));
    }
    /**
     * Execute import statement
     *
     * 1. Load the imported module
     * 2. Execute module if not already executed
     * 3. Bind exported values to current scope
     */
    executeImportStatement(stmt) {
        // Resolve module path
        const absolutePath = this.moduleLoader.resolveModulePath(stmt.module, this.currentFilePath);
        // Check if module is already executed
        let moduleEnv = this.moduleEnvironments.get(absolutePath);
        if (!moduleEnv) {
            // Load and execute the module
            const moduleInfo = this.moduleLoader.load(stmt.module, this.currentFilePath);
            moduleEnv = this.executeModule(moduleInfo);
            this.moduleEnvironments.set(absolutePath, moduleEnv);
        }
        // Bind imported symbols to current scope
        for (const specifier of stmt.imports) {
            const exportedValue = moduleEnv.get(specifier.name);
            if (exportedValue === undefined) {
                throw new RuntimeError(`Module '${stmt.module}' does not export '${specifier.name}'`);
            }
            // Use alias if provided, otherwise use original name
            const localName = specifier.alias || specifier.name;
            this.env.define(localName, exportedValue);
        }
    }
    /**
     * Execute export statement
     *
     * Just execute the inner declaration - export tracking is handled separately
     */
    executeExportStatement(stmt) {
        this.executeStatement(stmt.declaration);
    }
    /**
     * Execute a module and return its exported values
     */
    executeModule(moduleInfo) {
        // Save current state
        const savedEnv = this.env;
        const savedFilePath = this.currentFilePath;
        // Create new environment for module
        this.env = new RuntimeEnvironment();
        this.currentFilePath = moduleInfo.path;
        this.registerBuiltins();
        // Execute all statements in the module
        for (const stmt of moduleInfo.ast.statements) {
            this.executeStatement(stmt);
        }
        // Collect exported values
        const exports = new Map();
        for (const [name, exportInfo] of moduleInfo.exports) {
            const value = this.env.get(name);
            exports.set(name, value);
        }
        // Restore state
        this.env = savedEnv;
        this.currentFilePath = savedFilePath;
        return exports;
    }
}
exports.Interpreter = Interpreter;
//# sourceMappingURL=interpreter.js.map