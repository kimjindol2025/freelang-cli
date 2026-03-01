"use strict";
/**
 * Virtual Machine for FreeLang Bytecode
 *
 * Stack-based VM that executes bytecode instructions.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.VM = exports.VMError = void 0;
const bytecode_1 = require("./bytecode");
class VMError extends Error {
    constructor(message, line, column) {
        super(message);
        this.line = line;
        this.column = column;
        this.name = 'VMError';
    }
}
exports.VMError = VMError;
class VM {
    constructor() {
        this.stack = [];
        this.variables = new Map();
        this.ip = 0;
        this.chunk = null;
    }
    // Execute bytecode chunk
    run(chunk) {
        this.chunk = chunk;
        this.ip = 0;
        this.stack = [];
        this.variables.clear();
        while (this.ip < chunk.instructions.length) {
            const instr = chunk.instructions[this.ip];
            this.executeInstruction(instr);
        }
        // Return top of stack (or null if empty)
        return this.stack.length > 0 ? this.stack[this.stack.length - 1] : null;
    }
    // Execute single instruction
    executeInstruction(instr) {
        switch (instr.opcode) {
            case bytecode_1.Opcode.LOAD_CONST:
                this.opLoadConst(instr);
                break;
            case bytecode_1.Opcode.LOAD_TRUE:
                this.opLoadTrue();
                break;
            case bytecode_1.Opcode.LOAD_FALSE:
                this.opLoadFalse();
                break;
            case bytecode_1.Opcode.LOAD_VOID:
                this.opLoadVoid();
                break;
            case bytecode_1.Opcode.LOAD_VAR:
                this.opLoadVar(instr);
                break;
            case bytecode_1.Opcode.STORE_VAR:
                this.opStoreVar(instr);
                break;
            case bytecode_1.Opcode.DEFINE_VAR:
                this.opDefineVar(instr);
                break;
            case bytecode_1.Opcode.ADD:
                this.opAdd();
                break;
            case bytecode_1.Opcode.SUB:
                this.opSub();
                break;
            case bytecode_1.Opcode.MUL:
                this.opMul();
                break;
            case bytecode_1.Opcode.DIV:
                this.opDiv();
                break;
            case bytecode_1.Opcode.MOD:
                this.opMod();
                break;
            case bytecode_1.Opcode.NEG:
                this.opNeg();
                break;
            case bytecode_1.Opcode.EQ:
                this.opEq();
                break;
            case bytecode_1.Opcode.NE:
                this.opNe();
                break;
            case bytecode_1.Opcode.LT:
                this.opLt();
                break;
            case bytecode_1.Opcode.LE:
                this.opLe();
                break;
            case bytecode_1.Opcode.GT:
                this.opGt();
                break;
            case bytecode_1.Opcode.GE:
                this.opGe();
                break;
            case bytecode_1.Opcode.AND:
                this.opAnd();
                break;
            case bytecode_1.Opcode.OR:
                this.opOr();
                break;
            case bytecode_1.Opcode.NOT:
                this.opNot();
                break;
            case bytecode_1.Opcode.JUMP:
                this.opJump(instr);
                break;
            case bytecode_1.Opcode.JUMP_IF_FALSE:
                this.opJumpIfFalse(instr);
                break;
            case bytecode_1.Opcode.LOOP:
                this.opLoop(instr);
                break;
            case bytecode_1.Opcode.POP:
                this.opPop();
                break;
            case bytecode_1.Opcode.DUP:
                this.opDup();
                break;
            case bytecode_1.Opcode.BUILD_ARRAY:
                this.opBuildArray(instr);
                break;
            case bytecode_1.Opcode.BUILD_RANGE:
                this.opBuildRange();
                break;
            case bytecode_1.Opcode.PRINT:
                this.opPrint();
                break;
            case bytecode_1.Opcode.HALT:
                this.ip = this.chunk.instructions.length;
                return;
            default:
                throw new VMError(`Unknown opcode: ${instr.opcode}`, instr.line, instr.column);
        }
        this.ip++;
    }
    // Stack operations
    push(value) {
        this.stack.push(value);
    }
    pop() {
        if (this.stack.length === 0) {
            throw new VMError('Stack underflow');
        }
        return this.stack.pop();
    }
    peek(distance = 0) {
        if (this.stack.length <= distance) {
            throw new VMError('Stack underflow');
        }
        return this.stack[this.stack.length - 1 - distance];
    }
    // Opcode implementations
    opLoadConst(instr) {
        const index = instr.operand;
        const value = this.chunk.constants[index];
        this.push(value);
    }
    opLoadTrue() {
        this.push(true);
    }
    opLoadFalse() {
        this.push(false);
    }
    opLoadVoid() {
        this.push(null);
    }
    opLoadVar(instr) {
        const name = instr.operand;
        if (!this.variables.has(name)) {
            throw new VMError(`Variable '${name}' not found`, instr.line, instr.column);
        }
        this.push(this.variables.get(name));
    }
    opStoreVar(instr) {
        const name = instr.operand;
        const value = this.peek();
        if (!this.variables.has(name)) {
            throw new VMError(`Variable '${name}' not found`, instr.line, instr.column);
        }
        this.variables.set(name, value);
    }
    opDefineVar(instr) {
        const name = instr.operand;
        const value = this.pop();
        this.variables.set(name, value);
    }
    opAdd() {
        const b = this.pop();
        const a = this.pop();
        if (typeof a === 'number' && typeof b === 'number') {
            this.push(a + b);
        }
        else {
            throw new VMError('Operands must be numbers');
        }
    }
    opSub() {
        const b = this.pop();
        const a = this.pop();
        if (typeof a === 'number' && typeof b === 'number') {
            this.push(a - b);
        }
        else {
            throw new VMError('Operands must be numbers');
        }
    }
    opMul() {
        const b = this.pop();
        const a = this.pop();
        if (typeof a === 'number' && typeof b === 'number') {
            this.push(a * b);
        }
        else {
            throw new VMError('Operands must be numbers');
        }
    }
    opDiv() {
        const b = this.pop();
        const a = this.pop();
        if (typeof a === 'number' && typeof b === 'number') {
            if (b === 0) {
                throw new VMError('Division by zero');
            }
            this.push(a / b);
        }
        else {
            throw new VMError('Operands must be numbers');
        }
    }
    opMod() {
        const b = this.pop();
        const a = this.pop();
        if (typeof a === 'number' && typeof b === 'number') {
            this.push(a % b);
        }
        else {
            throw new VMError('Operands must be numbers');
        }
    }
    opNeg() {
        const a = this.pop();
        if (typeof a === 'number') {
            this.push(-a);
        }
        else {
            throw new VMError('Operand must be a number');
        }
    }
    opEq() {
        const b = this.pop();
        const a = this.pop();
        this.push(a === b);
    }
    opNe() {
        const b = this.pop();
        const a = this.pop();
        this.push(a !== b);
    }
    opLt() {
        const b = this.pop();
        const a = this.pop();
        if (typeof a === 'number' && typeof b === 'number') {
            this.push(a < b);
        }
        else {
            throw new VMError('Operands must be numbers');
        }
    }
    opLe() {
        const b = this.pop();
        const a = this.pop();
        if (typeof a === 'number' && typeof b === 'number') {
            this.push(a <= b);
        }
        else {
            throw new VMError('Operands must be numbers');
        }
    }
    opGt() {
        const b = this.pop();
        const a = this.pop();
        if (typeof a === 'number' && typeof b === 'number') {
            this.push(a > b);
        }
        else {
            throw new VMError('Operands must be numbers');
        }
    }
    opGe() {
        const b = this.pop();
        const a = this.pop();
        if (typeof a === 'number' && typeof b === 'number') {
            this.push(a >= b);
        }
        else {
            throw new VMError('Operands must be numbers');
        }
    }
    opAnd() {
        const b = this.pop();
        const a = this.pop();
        if (typeof a === 'boolean' && typeof b === 'boolean') {
            this.push(a && b);
        }
        else {
            throw new VMError('Operands must be booleans');
        }
    }
    opOr() {
        const b = this.pop();
        const a = this.pop();
        if (typeof a === 'boolean' && typeof b === 'boolean') {
            this.push(a || b);
        }
        else {
            throw new VMError('Operands must be booleans');
        }
    }
    opNot() {
        const a = this.pop();
        if (typeof a === 'boolean') {
            this.push(!a);
        }
        else {
            throw new VMError('Operand must be a boolean');
        }
    }
    opJump(instr) {
        const offset = instr.operand;
        this.ip += offset;
    }
    opJumpIfFalse(instr) {
        const condition = this.peek();
        if (condition === false) {
            const offset = instr.operand;
            this.ip += offset;
        }
    }
    opLoop(instr) {
        const offset = instr.operand;
        this.ip -= offset;
    }
    opPop() {
        this.pop();
    }
    opDup() {
        this.push(this.peek());
    }
    opBuildArray(instr) {
        const count = instr.operand;
        const elements = [];
        for (let i = 0; i < count; i++) {
            elements.unshift(this.pop());
        }
        this.push(elements);
    }
    opBuildRange() {
        const end = this.pop();
        const start = this.pop();
        if (typeof start === 'number' && typeof end === 'number') {
            // For now, just push as array [start, end]
            // Proper iterator would be implemented later
            this.push([start, end]);
        }
        else {
            throw new VMError('Range bounds must be numbers');
        }
    }
    opPrint() {
        const value = this.pop();
        console.log(this.valueToString(value));
        // Push void (null) back as print() returns void
        this.push(null);
    }
    valueToString(value) {
        if (Array.isArray(value)) {
            return '[' + value.map(v => this.valueToString(v)).join(', ') + ']';
        }
        if (value === null) {
            return 'void';
        }
        return String(value);
    }
}
exports.VM = VM;
//# sourceMappingURL=vm.js.map