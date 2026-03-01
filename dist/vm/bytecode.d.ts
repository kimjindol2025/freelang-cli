/**
 * Bytecode Instructions for FreeLang VM
 *
 * Stack-based bytecode instruction set for efficient execution.
 */
export declare enum Opcode {
    LOAD_CONST = 0,// Load constant onto stack
    LOAD_TRUE = 1,// Load boolean true
    LOAD_FALSE = 2,// Load boolean false
    LOAD_VOID = 3,// Load void value
    LOAD_VAR = 4,// Load variable onto stack
    STORE_VAR = 5,// Store stack top to variable
    DEFINE_VAR = 6,// Define new variable
    ADD = 7,// a + b
    SUB = 8,// a - b
    MUL = 9,// a * b
    DIV = 10,// a / b
    MOD = 11,// a % b
    NEG = 12,// -a
    EQ = 13,// a == b
    NE = 14,// a != b
    LT = 15,// a < b
    LE = 16,// a <= b
    GT = 17,// a > b
    GE = 18,// a >= b
    AND = 19,// a && b
    OR = 20,// a || b
    NOT = 21,// !a
    JUMP = 22,// Unconditional jump
    JUMP_IF_FALSE = 23,// Jump if stack top is false
    JUMP_IF_TRUE = 24,// Jump if stack top is true
    LOOP = 25,// Jump backward (for loops)
    CALL = 26,// Call function (n arguments)
    RETURN = 27,// Return from function
    BUILD_ARRAY = 28,// Build array from n stack elements
    INDEX = 29,// Array indexing
    BUILD_STRUCT = 30,// Build struct from fields
    GET_FIELD = 31,// Get struct field
    POP = 32,// Pop and discard stack top
    DUP = 33,// Duplicate stack top
    BUILD_RANGE = 34,// Build range from start, end
    PRINT = 35,// Built-in print function
    HALT = 36
}
export interface Instruction {
    opcode: Opcode;
    operand?: number | string;
    line?: number;
    column?: number;
}
export type ConstantValue = number | string | boolean;
export interface Chunk {
    name: string;
    instructions: Instruction[];
    constants: ConstantValue[];
    locals: string[];
    arity: number;
}
export declare function makeInstruction(opcode: Opcode, operand?: number | string, line?: number, column?: number): Instruction;
export declare function opcodeToString(opcode: Opcode): string;
export declare function disassembleInstruction(instr: Instruction, index: number): string;
export declare function disassembleChunk(chunk: Chunk): string;
export declare function addConstant(chunk: Chunk, value: ConstantValue): number;
export declare function addLocal(chunk: Chunk, name: string): number;
export declare function resolveLocal(chunk: Chunk, name: string): number;
export declare function createChunk(name: string, arity?: number): Chunk;
export declare function emitInstruction(chunk: Chunk, opcode: Opcode, operand?: number | string, line?: number, column?: number): number;
export declare function patchJump(chunk: Chunk, offset: number): void;
export declare function currentOffset(chunk: Chunk): number;
//# sourceMappingURL=bytecode.d.ts.map