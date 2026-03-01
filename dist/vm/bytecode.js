"use strict";
/**
 * Bytecode Instructions for FreeLang VM
 *
 * Stack-based bytecode instruction set for efficient execution.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.Opcode = void 0;
exports.makeInstruction = makeInstruction;
exports.opcodeToString = opcodeToString;
exports.disassembleInstruction = disassembleInstruction;
exports.disassembleChunk = disassembleChunk;
exports.addConstant = addConstant;
exports.addLocal = addLocal;
exports.resolveLocal = resolveLocal;
exports.createChunk = createChunk;
exports.emitInstruction = emitInstruction;
exports.patchJump = patchJump;
exports.currentOffset = currentOffset;
// Opcode enumeration
var Opcode;
(function (Opcode) {
    // Constants
    Opcode[Opcode["LOAD_CONST"] = 0] = "LOAD_CONST";
    Opcode[Opcode["LOAD_TRUE"] = 1] = "LOAD_TRUE";
    Opcode[Opcode["LOAD_FALSE"] = 2] = "LOAD_FALSE";
    Opcode[Opcode["LOAD_VOID"] = 3] = "LOAD_VOID";
    // Variables
    Opcode[Opcode["LOAD_VAR"] = 4] = "LOAD_VAR";
    Opcode[Opcode["STORE_VAR"] = 5] = "STORE_VAR";
    Opcode[Opcode["DEFINE_VAR"] = 6] = "DEFINE_VAR";
    // Arithmetic
    Opcode[Opcode["ADD"] = 7] = "ADD";
    Opcode[Opcode["SUB"] = 8] = "SUB";
    Opcode[Opcode["MUL"] = 9] = "MUL";
    Opcode[Opcode["DIV"] = 10] = "DIV";
    Opcode[Opcode["MOD"] = 11] = "MOD";
    Opcode[Opcode["NEG"] = 12] = "NEG";
    // Comparison
    Opcode[Opcode["EQ"] = 13] = "EQ";
    Opcode[Opcode["NE"] = 14] = "NE";
    Opcode[Opcode["LT"] = 15] = "LT";
    Opcode[Opcode["LE"] = 16] = "LE";
    Opcode[Opcode["GT"] = 17] = "GT";
    Opcode[Opcode["GE"] = 18] = "GE";
    // Logical
    Opcode[Opcode["AND"] = 19] = "AND";
    Opcode[Opcode["OR"] = 20] = "OR";
    Opcode[Opcode["NOT"] = 21] = "NOT";
    // Control Flow
    Opcode[Opcode["JUMP"] = 22] = "JUMP";
    Opcode[Opcode["JUMP_IF_FALSE"] = 23] = "JUMP_IF_FALSE";
    Opcode[Opcode["JUMP_IF_TRUE"] = 24] = "JUMP_IF_TRUE";
    Opcode[Opcode["LOOP"] = 25] = "LOOP";
    // Functions
    Opcode[Opcode["CALL"] = 26] = "CALL";
    Opcode[Opcode["RETURN"] = 27] = "RETURN";
    // Arrays
    Opcode[Opcode["BUILD_ARRAY"] = 28] = "BUILD_ARRAY";
    Opcode[Opcode["INDEX"] = 29] = "INDEX";
    // Structs
    Opcode[Opcode["BUILD_STRUCT"] = 30] = "BUILD_STRUCT";
    Opcode[Opcode["GET_FIELD"] = 31] = "GET_FIELD";
    // Stack manipulation
    Opcode[Opcode["POP"] = 32] = "POP";
    Opcode[Opcode["DUP"] = 33] = "DUP";
    // Ranges
    Opcode[Opcode["BUILD_RANGE"] = 34] = "BUILD_RANGE";
    // Built-ins
    Opcode[Opcode["PRINT"] = 35] = "PRINT";
    // Halt
    Opcode[Opcode["HALT"] = 36] = "HALT";
})(Opcode || (exports.Opcode = Opcode = {}));
// Bytecode utilities
function makeInstruction(opcode, operand, line, column) {
    return { opcode, operand, line, column };
}
function opcodeToString(opcode) {
    return Opcode[opcode];
}
function disassembleInstruction(instr, index) {
    const opcodeName = opcodeToString(instr.opcode).padEnd(16);
    const operand = instr.operand !== undefined ? `${instr.operand}` : '';
    const location = instr.line !== undefined ? `  (line ${instr.line})` : '';
    return `${String(index).padStart(4, '0')}  ${opcodeName} ${operand}${location}`;
}
function disassembleChunk(chunk) {
    const lines = [];
    lines.push(`=== ${chunk.name} ===`);
    lines.push(`Arity: ${chunk.arity}`);
    lines.push(`Locals: [${chunk.locals.join(', ')}]`);
    lines.push(`Constants: [${chunk.constants.join(', ')}]`);
    lines.push('');
    lines.push('Instructions:');
    for (let i = 0; i < chunk.instructions.length; i++) {
        lines.push(disassembleInstruction(chunk.instructions[i], i));
    }
    return lines.join('\n');
}
// Helper: Add constant to chunk and return its index
function addConstant(chunk, value) {
    // Check if constant already exists
    const existingIndex = chunk.constants.indexOf(value);
    if (existingIndex !== -1) {
        return existingIndex;
    }
    chunk.constants.push(value);
    return chunk.constants.length - 1;
}
// Helper: Add local variable
function addLocal(chunk, name) {
    chunk.locals.push(name);
    return chunk.locals.length - 1;
}
// Helper: Resolve local variable index
function resolveLocal(chunk, name) {
    for (let i = chunk.locals.length - 1; i >= 0; i--) {
        if (chunk.locals[i] === name) {
            return i;
        }
    }
    return -1;
}
// Create empty chunk
function createChunk(name, arity = 0) {
    return {
        name,
        instructions: [],
        constants: [],
        locals: [],
        arity
    };
}
// Emit instruction to chunk
function emitInstruction(chunk, opcode, operand, line, column) {
    chunk.instructions.push(makeInstruction(opcode, operand, line, column));
    return chunk.instructions.length - 1;
}
// Patch jump instruction (used for control flow)
function patchJump(chunk, offset) {
    const jump = chunk.instructions.length - offset - 1;
    chunk.instructions[offset].operand = jump;
}
// Get current instruction offset (for jumps)
function currentOffset(chunk) {
    return chunk.instructions.length;
}
//# sourceMappingURL=bytecode.js.map