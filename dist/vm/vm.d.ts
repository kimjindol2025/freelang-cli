/**
 * Virtual Machine for FreeLang Bytecode
 *
 * Stack-based VM that executes bytecode instructions.
 */
import { Chunk } from './bytecode';
export type VMValue = number | string | boolean | VMValue[] | null;
export declare class VMError extends Error {
    line?: number | undefined;
    column?: number | undefined;
    constructor(message: string, line?: number | undefined, column?: number | undefined);
}
export declare class VM {
    private stack;
    private variables;
    private ip;
    private chunk;
    constructor();
    run(chunk: Chunk): VMValue;
    private executeInstruction;
    private push;
    private pop;
    private peek;
    private opLoadConst;
    private opLoadTrue;
    private opLoadFalse;
    private opLoadVoid;
    private opLoadVar;
    private opStoreVar;
    private opDefineVar;
    private opAdd;
    private opSub;
    private opMul;
    private opDiv;
    private opMod;
    private opNeg;
    private opEq;
    private opNe;
    private opLt;
    private opLe;
    private opGt;
    private opGe;
    private opAnd;
    private opOr;
    private opNot;
    private opJump;
    private opJumpIfFalse;
    private opLoop;
    private opPop;
    private opDup;
    private opBuildArray;
    private opBuildRange;
    private opPrint;
    private valueToString;
}
//# sourceMappingURL=vm.d.ts.map