"use strict";
/**
 * FreeLang REPL - Interactive Read-Eval-Print Loop
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.REPL = void 0;
const readline = __importStar(require("readline"));
const parser_1 = require("../parser/parser");
const typechecker_1 = require("../typechecker/typechecker");
const interpreter_1 = require("../interpreter/interpreter");
const error_1 = require("../errors/error");
class REPL {
    constructor() {
        this.history = [];
        this.interpreter = new interpreter_1.Interpreter();
        this.rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout,
            history: [],
        });
    }
    start() {
        console.log('🚀 FreeLang REPL v1.0');
        console.log('Type "exit" to quit, "help" for commands\n');
        this.prompt();
    }
    prompt() {
        this.rl.question('fl> ', (input) => {
            if (input.toLowerCase() === 'exit') {
                this.rl.close();
                console.log('\n👋 Goodbye!');
                return;
            }
            if (input.toLowerCase() === 'help') {
                this.printHelp();
                this.prompt();
                return;
            }
            if (input.toLowerCase() === 'history') {
                this.printHistory();
                this.prompt();
                return;
            }
            if (input.toLowerCase() === 'clear') {
                console.clear();
                this.prompt();
                return;
            }
            if (input.trim().length === 0) {
                this.prompt();
                return;
            }
            this.evaluate(input);
            this.history.push(input);
            this.prompt();
        });
    }
    evaluate(code) {
        try {
            // Parse
            const parser = new parser_1.Parser(code);
            const ast = parser.parse();
            // Type check
            const typeChecker = new typechecker_1.TypeChecker();
            const typed = typeChecker.check(ast);
            // Interpret
            const result = this.interpreter.interpret(typed);
            // Display result
            if (result !== undefined && result !== null) {
                this.printValue(result);
            }
        }
        catch (error) {
            if (error instanceof error_1.FreeLangError) {
                console.error(error.format());
            }
            else if (error instanceof Error) {
                console.error(`\n❌ Error: ${error.message}`);
            }
            else {
                console.error(`\n❌ Unknown error: ${error}`);
            }
        }
    }
    printValue(value, indent = 0) {
        const spaces = ' '.repeat(indent);
        if (value === null) {
            console.log(`${spaces}null`);
        }
        else if (value === undefined) {
            console.log(`${spaces}undefined`);
        }
        else if (typeof value === 'boolean') {
            console.log(`${spaces}${value ? '✓ true' : '✗ false'}`);
        }
        else if (typeof value === 'number') {
            console.log(`${spaces}${value}`);
        }
        else if (typeof value === 'string') {
            console.log(`${spaces}"${value}"`);
        }
        else if (Array.isArray(value)) {
            console.log(`${spaces}[`);
            value.forEach(item => this.printValue(item, indent + 2));
            console.log(`${spaces}]`);
        }
        else if (typeof value === 'object') {
            console.log(`${spaces}{`);
            for (const key in value) {
                console.log(`${spaces}  ${key}: `, 'end');
                this.printValue(value[key], indent + 4);
            }
            console.log(`${spaces}}`);
        }
        else {
            console.log(`${spaces}${value}`);
        }
    }
    printHelp() {
        console.log(`
📚 FreeLang REPL Commands:
  help      - Show this help message
  history   - Show command history
  clear     - Clear screen
  exit      - Exit REPL

💡 Tips:
  • Use variable declarations: let x = 10;
  • Use functions: fn add(a, b) => a + b
  • Use type annotations: let x: number = 5;
  • Multi-line code: Use semicolons at line ends
    `);
    }
    printHistory() {
        console.log('\n📜 Command History:');
        this.history.forEach((cmd, idx) => {
            console.log(`  ${idx + 1}: ${cmd}`);
        });
        console.log('');
    }
}
exports.REPL = REPL;
// Entry point
if (require.main === module) {
    const repl = new REPL();
    repl.start();
}
//# sourceMappingURL=repl.js.map