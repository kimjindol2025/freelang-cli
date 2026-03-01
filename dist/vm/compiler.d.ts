/**
 * Bytecode Compiler for FreeLang
 *
 * Compiles AST to bytecode instructions for the VM.
 */
import * as AST from '../parser/ast';
import { Chunk } from './bytecode';
export declare class CompilerError extends Error {
    line?: number | undefined;
    column?: number | undefined;
    constructor(message: string, line?: number | undefined, column?: number | undefined);
}
export declare class Compiler {
    private currentChunk;
    private loopStack;
    constructor();
    compile(program: AST.Program): Chunk;
    private compileStatement;
    private compileLetStatement;
    private compileExpressionStatement;
    private compileBlockStatement;
    private compileIfStatement;
    private compileWhileStatement;
    private compileForStatement;
    private compileReturnStatement;
    private compileBreakStatement;
    private compileContinueStatement;
    private compileFunctionDeclaration;
    private compileExpression;
    private compileNumberLiteral;
    private compileStringLiteral;
    private compileBooleanLiteral;
    private compileIdentifier;
    private compileBinaryExpression;
    private compileUnaryExpression;
    private compileCallExpression;
    private compileArrayLiteral;
    private compileRangeExpression;
}
//# sourceMappingURL=compiler.d.ts.map