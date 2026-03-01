"use strict";
/**
 * Bytecode Compiler for FreeLang
 *
 * Compiles AST to bytecode instructions for the VM.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.Compiler = exports.CompilerError = void 0;
const bytecode_1 = require("./bytecode");
class CompilerError extends Error {
    constructor(message, line, column) {
        super(message);
        this.line = line;
        this.column = column;
        this.name = 'CompilerError';
    }
}
exports.CompilerError = CompilerError;
class Compiler {
    constructor() {
        this.currentChunk = (0, bytecode_1.createChunk)('<main>', 0);
        this.loopStack = [];
    }
    // Main compilation entry point
    compile(program) {
        for (const statement of program.statements) {
            this.compileStatement(statement);
        }
        // Emit HALT at the end
        (0, bytecode_1.emitInstruction)(this.currentChunk, bytecode_1.Opcode.HALT);
        return this.currentChunk;
    }
    // Compile statement
    compileStatement(stmt) {
        switch (stmt.stmtKind) {
            case 'LetStatement':
                this.compileLetStatement(stmt);
                break;
            case 'ExpressionStatement':
                this.compileExpressionStatement(stmt);
                break;
            case 'BlockStatement':
                this.compileBlockStatement(stmt);
                break;
            case 'IfStatement':
                this.compileIfStatement(stmt);
                break;
            case 'WhileStatement':
                this.compileWhileStatement(stmt);
                break;
            case 'ForStatement':
                this.compileForStatement(stmt);
                break;
            case 'ReturnStatement':
                this.compileReturnStatement(stmt);
                break;
            case 'BreakStatement':
                this.compileBreakStatement();
                break;
            case 'ContinueStatement':
                this.compileContinueStatement();
                break;
            case 'FunctionDeclaration':
                this.compileFunctionDeclaration(stmt);
                break;
            case 'StructDeclaration':
                // Structs are handled at type-check time, no runtime action needed
                break;
            default:
                throw new CompilerError(`Unknown statement: ${stmt.stmtKind}`);
        }
    }
    compileLetStatement(stmt) {
        // Compile initializer (or default value)
        if (stmt.initializer) {
            this.compileExpression(stmt.initializer);
        }
        else {
            throw new CompilerError('Uninitialized variables should have been caught by type checker');
        }
        // Define variable
        (0, bytecode_1.addLocal)(this.currentChunk, stmt.name);
        (0, bytecode_1.emitInstruction)(this.currentChunk, bytecode_1.Opcode.DEFINE_VAR, stmt.name, stmt.line, stmt.column);
    }
    compileExpressionStatement(stmt) {
        this.compileExpression(stmt.expression);
        // Pop the result (not used)
        (0, bytecode_1.emitInstruction)(this.currentChunk, bytecode_1.Opcode.POP);
    }
    compileBlockStatement(stmt) {
        for (const statement of stmt.statements) {
            this.compileStatement(statement);
        }
    }
    compileIfStatement(stmt) {
        // Compile condition
        this.compileExpression(stmt.condition);
        // Jump to else/end if false
        const thenJump = (0, bytecode_1.emitInstruction)(this.currentChunk, bytecode_1.Opcode.JUMP_IF_FALSE);
        // Pop condition (executed when condition is true)
        (0, bytecode_1.emitInstruction)(this.currentChunk, bytecode_1.Opcode.POP);
        // Compile then branch
        this.compileStatement(stmt.thenBranch);
        // Jump over the false branch (needed even without else)
        const endJump = (0, bytecode_1.emitInstruction)(this.currentChunk, bytecode_1.Opcode.JUMP);
        // Patch then jump to false branch
        (0, bytecode_1.patchJump)(this.currentChunk, thenJump);
        // Pop condition (executed when condition is false)
        (0, bytecode_1.emitInstruction)(this.currentChunk, bytecode_1.Opcode.POP);
        if (stmt.elseBranch) {
            // Compile else branch
            this.compileStatement(stmt.elseBranch);
        }
        // Patch end jump
        (0, bytecode_1.patchJump)(this.currentChunk, endJump);
    }
    compileWhileStatement(stmt) {
        const loopStart = (0, bytecode_1.currentOffset)(this.currentChunk);
        const loopContext = { start: loopStart, breaks: [] };
        this.loopStack.push(loopContext);
        // Compile condition
        this.compileExpression(stmt.condition);
        // Jump to end if false
        const exitJump = (0, bytecode_1.emitInstruction)(this.currentChunk, bytecode_1.Opcode.JUMP_IF_FALSE);
        // Pop condition
        (0, bytecode_1.emitInstruction)(this.currentChunk, bytecode_1.Opcode.POP);
        // Compile body
        this.compileStatement(stmt.body);
        // Loop back to start
        const loopOffset = (0, bytecode_1.currentOffset)(this.currentChunk) - loopStart + 1;
        (0, bytecode_1.emitInstruction)(this.currentChunk, bytecode_1.Opcode.LOOP, loopOffset);
        // Patch exit jump
        (0, bytecode_1.patchJump)(this.currentChunk, exitJump);
        // Pop condition
        (0, bytecode_1.emitInstruction)(this.currentChunk, bytecode_1.Opcode.POP);
        // Patch break jumps
        const context = this.loopStack.pop();
        for (const breakOffset of context.breaks) {
            (0, bytecode_1.patchJump)(this.currentChunk, breakOffset);
        }
    }
    compileForStatement(stmt) {
        // Compile range expression
        this.compileExpression(stmt.iterable);
        // For now, assume range is on stack
        // TODO: Implement proper iterator protocol
        // Store loop variable
        (0, bytecode_1.addLocal)(this.currentChunk, stmt.variable);
        (0, bytecode_1.emitInstruction)(this.currentChunk, bytecode_1.Opcode.DEFINE_VAR, stmt.variable);
        const loopStart = (0, bytecode_1.currentOffset)(this.currentChunk);
        const loopContext = { start: loopStart, breaks: [] };
        this.loopStack.push(loopContext);
        // Compile body
        this.compileStatement(stmt.body);
        // Loop back to start
        const loopOffset = (0, bytecode_1.currentOffset)(this.currentChunk) - loopStart + 1;
        (0, bytecode_1.emitInstruction)(this.currentChunk, bytecode_1.Opcode.LOOP, loopOffset);
        // Patch break jumps
        const context = this.loopStack.pop();
        for (const breakOffset of context.breaks) {
            (0, bytecode_1.patchJump)(this.currentChunk, breakOffset);
        }
    }
    compileReturnStatement(stmt) {
        if (stmt.value) {
            this.compileExpression(stmt.value);
        }
        else {
            (0, bytecode_1.emitInstruction)(this.currentChunk, bytecode_1.Opcode.LOAD_VOID);
        }
        (0, bytecode_1.emitInstruction)(this.currentChunk, bytecode_1.Opcode.RETURN);
    }
    compileBreakStatement() {
        if (this.loopStack.length === 0) {
            throw new CompilerError('Break outside of loop');
        }
        // Emit jump and record offset for patching
        const jumpOffset = (0, bytecode_1.emitInstruction)(this.currentChunk, bytecode_1.Opcode.JUMP);
        this.loopStack[this.loopStack.length - 1].breaks.push(jumpOffset);
    }
    compileContinueStatement() {
        if (this.loopStack.length === 0) {
            throw new CompilerError('Continue outside of loop');
        }
        // Jump back to loop start
        const context = this.loopStack[this.loopStack.length - 1];
        const loopOffset = (0, bytecode_1.currentOffset)(this.currentChunk) - context.start + 1;
        (0, bytecode_1.emitInstruction)(this.currentChunk, bytecode_1.Opcode.LOOP, loopOffset);
    }
    compileFunctionDeclaration(stmt) {
        // TODO: Compile function as separate chunk
        // For now, functions are not supported in bytecode mode
        throw new CompilerError('Functions not yet supported in bytecode mode');
    }
    // Compile expression
    compileExpression(expr) {
        switch (expr.exprKind) {
            case 'NumberLiteral':
                this.compileNumberLiteral(expr);
                break;
            case 'StringLiteral':
                this.compileStringLiteral(expr);
                break;
            case 'BooleanLiteral':
                this.compileBooleanLiteral(expr);
                break;
            case 'Identifier':
                this.compileIdentifier(expr);
                break;
            case 'BinaryExpression':
                this.compileBinaryExpression(expr);
                break;
            case 'UnaryExpression':
                this.compileUnaryExpression(expr);
                break;
            case 'CallExpression':
                this.compileCallExpression(expr);
                break;
            case 'ArrayLiteral':
                this.compileArrayLiteral(expr);
                break;
            case 'RangeExpression':
                this.compileRangeExpression(expr);
                break;
            default:
                throw new CompilerError(`Unknown expression: ${expr.exprKind}`);
        }
    }
    compileNumberLiteral(expr) {
        const index = (0, bytecode_1.addConstant)(this.currentChunk, expr.value);
        (0, bytecode_1.emitInstruction)(this.currentChunk, bytecode_1.Opcode.LOAD_CONST, index, expr.line, expr.column);
    }
    compileStringLiteral(expr) {
        const index = (0, bytecode_1.addConstant)(this.currentChunk, expr.value);
        (0, bytecode_1.emitInstruction)(this.currentChunk, bytecode_1.Opcode.LOAD_CONST, index, expr.line, expr.column);
    }
    compileBooleanLiteral(expr) {
        const opcode = expr.value ? bytecode_1.Opcode.LOAD_TRUE : bytecode_1.Opcode.LOAD_FALSE;
        (0, bytecode_1.emitInstruction)(this.currentChunk, opcode, undefined, expr.line, expr.column);
    }
    compileIdentifier(expr) {
        (0, bytecode_1.emitInstruction)(this.currentChunk, bytecode_1.Opcode.LOAD_VAR, expr.name, expr.line, expr.column);
    }
    compileBinaryExpression(expr) {
        // Assignment is special
        if (expr.operator === '=') {
            if (expr.left.exprKind !== 'Identifier') {
                throw new CompilerError('Invalid assignment target');
            }
            this.compileExpression(expr.right);
            (0, bytecode_1.emitInstruction)(this.currentChunk, bytecode_1.Opcode.STORE_VAR, expr.left.name, expr.line, expr.column);
            return;
        }
        // Regular binary operators
        this.compileExpression(expr.left);
        this.compileExpression(expr.right);
        const opcodeMap = {
            '+': bytecode_1.Opcode.ADD,
            '-': bytecode_1.Opcode.SUB,
            '*': bytecode_1.Opcode.MUL,
            '/': bytecode_1.Opcode.DIV,
            '%': bytecode_1.Opcode.MOD,
            '==': bytecode_1.Opcode.EQ,
            '!=': bytecode_1.Opcode.NE,
            '<': bytecode_1.Opcode.LT,
            '<=': bytecode_1.Opcode.LE,
            '>': bytecode_1.Opcode.GT,
            '>=': bytecode_1.Opcode.GE,
            '&&': bytecode_1.Opcode.AND,
            '||': bytecode_1.Opcode.OR
        };
        const opcode = opcodeMap[expr.operator];
        if (opcode === undefined) {
            throw new CompilerError(`Unknown operator: ${expr.operator}`);
        }
        (0, bytecode_1.emitInstruction)(this.currentChunk, opcode, undefined, expr.line, expr.column);
    }
    compileUnaryExpression(expr) {
        this.compileExpression(expr.operand);
        const opcodeMap = {
            '-': bytecode_1.Opcode.NEG,
            '!': bytecode_1.Opcode.NOT
        };
        const opcode = opcodeMap[expr.operator];
        if (opcode === undefined) {
            throw new CompilerError(`Unknown unary operator: ${expr.operator}`);
        }
        (0, bytecode_1.emitInstruction)(this.currentChunk, opcode, undefined, expr.line, expr.column);
    }
    compileCallExpression(expr) {
        // Check if it's a built-in function
        if (expr.callee.exprKind === 'Identifier') {
            const name = expr.callee.name;
            if (name === 'print') {
                // Built-in print function
                if (expr.args.length !== 1) {
                    throw new CompilerError('print() requires exactly 1 argument');
                }
                this.compileExpression(expr.args[0]);
                (0, bytecode_1.emitInstruction)(this.currentChunk, bytecode_1.Opcode.PRINT, undefined, expr.line, expr.column);
                return;
            }
        }
        // Regular function call
        this.compileExpression(expr.callee);
        for (const arg of expr.args) {
            this.compileExpression(arg);
        }
        (0, bytecode_1.emitInstruction)(this.currentChunk, bytecode_1.Opcode.CALL, expr.args.length, expr.line, expr.column);
    }
    compileArrayLiteral(expr) {
        for (const element of expr.elements) {
            this.compileExpression(element);
        }
        (0, bytecode_1.emitInstruction)(this.currentChunk, bytecode_1.Opcode.BUILD_ARRAY, expr.elements.length, expr.line, expr.column);
    }
    compileRangeExpression(expr) {
        this.compileExpression(expr.start);
        this.compileExpression(expr.end);
        (0, bytecode_1.emitInstruction)(this.currentChunk, bytecode_1.Opcode.BUILD_RANGE, undefined, expr.line, expr.column);
    }
}
exports.Compiler = Compiler;
//# sourceMappingURL=compiler.js.map