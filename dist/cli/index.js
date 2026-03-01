#!/usr/bin/env node
"use strict";
/**
 * FreeLang CLI - Main Entry Point
 * 명령어: freelang run, freelang build, freelang repl, etc.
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
const fsExtra = __importStar(require("../utils/fs-extra"));
const path = __importStar(require("path"));
const colors_1 = require("../utils/colors");
const cli_1 = require("../utils/cli");
const parser_1 = require("../parser/parser");
const typechecker_1 = require("../typechecker/typechecker");
const interpreter_1 = require("../interpreter/interpreter");
const compiler_1 = require("../vm/compiler");
const vm_1 = require("../vm/vm");
const loader_1 = require("../modules/loader");
const readline = __importStar(require("readline"));
const VERSION = '1.0.0';
/**
 * Run a FreeLang program
 */
async function runProgram(filePath, options = {}) {
    try {
        // 파일 존재 확인
        if (!fsExtra.existsSync(filePath)) {
            console.error(colors_1.chalk.red(`❌ 파일을 찾을 수 없습니다: ${filePath}`));
            process.exit(1);
        }
        // 절대 경로로 변환
        const absolutePath = path.resolve(filePath);
        console.log(colors_1.chalk.blue(`\n▶️  실행: ${colors_1.chalk.bold(filePath)}\n`));
        // 공유 모듈 로더 생성
        const moduleLoader = new loader_1.ModuleLoader();
        // 메인 모듈 로드 (의존성 포함)
        const mainModule = moduleLoader.load(absolutePath);
        if (options.ast) {
            console.log(colors_1.chalk.gray('🌳 AST:'));
            console.log(JSON.stringify(mainModule.ast, null, 2));
            console.log();
        }
        // 타입 체커에 모듈 로더 전달
        const typeChecker = new typechecker_1.TypeChecker(moduleLoader);
        typeChecker.setCurrentFile(absolutePath);
        const typedAST = typeChecker.check(mainModule.ast);
        // 인터프리터에 모듈 로더 전달
        const interpreter = new interpreter_1.Interpreter(moduleLoader);
        interpreter.setCurrentFile(absolutePath);
        const result = interpreter.interpret(typedAST);
        if (result !== undefined) {
            console.log(colors_1.chalk.gray('📤 Result:'));
            console.log(result);
        }
        console.log(colors_1.chalk.green('\n✅ 프로그램이 성공적으로 실행되었습니다\n'));
    }
    catch (error) {
        const err = error;
        console.error(colors_1.chalk.red(`\n❌ 오류: ${err.message}\n`));
        if (options.debug && err.stack) {
            console.error(colors_1.chalk.gray(err.stack));
        }
        process.exit(1);
    }
}
/**
 * Build a FreeLang program to bytecode
 */
async function buildProgram(filePath, outputPath, options = {}) {
    try {
        // 파일 존재 확인
        if (!fsExtra.existsSync(filePath)) {
            console.error(colors_1.chalk.red(`❌ 파일을 찾을 수 없습니다: ${filePath}`));
            process.exit(1);
        }
        // 파일 읽기
        const code = fsExtra.readFileSync(filePath, 'utf-8');
        const fileName = path.basename(filePath, '.free');
        const out = outputPath || `${fileName}.bc`;
        console.log(colors_1.chalk.blue(`\n🔨 빌드: ${colors_1.chalk.bold(filePath)}\n`));
        // 파싱 (Parser가 내부에서 Lexer를 생성함)
        const parser = new parser_1.Parser(code);
        const ast = parser.parse();
        // 타입 체킹
        const typeChecker = new typechecker_1.TypeChecker();
        const typedAST = typeChecker.check(ast);
        // VM 바이트코드로 컴파일
        const compiler = new compiler_1.Compiler();
        const chunk = compiler.compile(typedAST);
        // 바이트코드 저장 (JSON으로 serialize)
        const bytecodeJson = JSON.stringify(chunk);
        fsExtra.writeFileSync(out, bytecodeJson, 'utf-8');
        console.log(colors_1.chalk.green(`✅ 빌드 완료: ${colors_1.chalk.bold(out)}\n`));
        console.log(colors_1.chalk.gray(`💾 크기: ${fsExtra.statSync(out).size} bytes\n`));
        if (options.run) {
            console.log(colors_1.chalk.blue('▶️  바이트코드 실행:\n'));
            const vm = new vm_1.VM();
            const result = vm.run(chunk);
            if (result !== undefined) {
                console.log(colors_1.chalk.gray('📤 Result:'));
                console.log(result);
            }
        }
    }
    catch (error) {
        const err = error;
        console.error(colors_1.chalk.red(`\n❌ 빌드 오류: ${err.message}\n`));
        if (options.debug && err.stack) {
            console.error(colors_1.chalk.gray(err.stack));
        }
        process.exit(1);
    }
}
/**
 * Start REPL (Read-Eval-Print Loop)
 */
async function startREPL() {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
    });
    const interpreter = new interpreter_1.Interpreter();
    console.log(colors_1.chalk.blue(`🎯 FreeLang REPL v${VERSION}`));
    console.log(colors_1.chalk.gray('exit() 또는 Ctrl+C를 입력하여 종료합니다.\n'));
    const prompt = () => {
        rl.question(colors_1.chalk.cyan('free> '), (input) => {
            if (input.toLowerCase() === 'exit()' || input.toLowerCase() === 'exit') {
                console.log(colors_1.chalk.blue('\n👋 안녕히 가세요!\n'));
                rl.close();
                return;
            }
            try {
                if (!input.trim()) {
                    prompt();
                    return;
                }
                const parser = new parser_1.Parser(input);
                const ast = parser.parse();
                const typeChecker = new typechecker_1.TypeChecker();
                const typedAST = typeChecker.check(ast);
                const result = interpreter.interpret(typedAST);
                if (result !== undefined) {
                    console.log(colors_1.chalk.yellow(JSON.stringify(result, null, 2)));
                }
            }
            catch (error) {
                const err = error;
                console.error(colors_1.chalk.red(`오류: ${err.message}`));
            }
            prompt();
        });
    };
    prompt();
}
/**
 * Discover test files recursively
 */
function findTestFiles(dir, pattern = '.test.ts') {
    const testFiles = [];
    function traverse(currentDir) {
        try {
            const files = fsExtra.readdirSync(currentDir);
            for (const file of files) {
                const filePath = path.join(currentDir, file);
                const stat = fsExtra.statSync(filePath);
                if (stat.isDirectory()) {
                    if (!file.startsWith('.') && file !== 'node_modules' && file !== 'dist') {
                        traverse(filePath);
                    }
                }
                else if (file.endsWith(pattern)) {
                    testFiles.push(filePath);
                }
            }
        }
        catch (error) {
            // Silently skip directories we can't read
        }
    }
    traverse(dir);
    return testFiles;
}
/**
 * Run tests using @freelang/test framework
 */
async function runTests(pattern, options = {}) {
    try {
        console.log(colors_1.chalk.blue(`\n🧪 Running FreeLang Tests\n`));
        const testDir = pattern || 'src';
        // Find test files
        const testFiles = findTestFiles(testDir);
        if (testFiles.length === 0) {
            console.log(colors_1.chalk.yellow(`⚠️  No test files found in ${testDir}`));
            return;
        }
        console.log(colors_1.chalk.gray(`Found ${testFiles.length} test file(s)\n`));
        let totalPassed = 0;
        let totalFailed = 0;
        // Run each test file
        for (const testFile of testFiles) {
            try {
                console.log(colors_1.chalk.cyan(`📄 ${testFile}`));
                // Read and execute test file
                const code = fsExtra.readFileSync(testFile, 'utf-8');
                // Parse and execute
                const parser = new parser_1.Parser(code);
                const ast = parser.parse();
                const typeChecker = new typechecker_1.TypeChecker();
                const typedAST = typeChecker.check(ast);
                const interpreter = new interpreter_1.Interpreter();
                interpreter.interpret(typedAST);
                // The test framework will report results
                console.log();
            }
            catch (error) {
                const err = error;
                console.error(colors_1.chalk.red(`❌ Error in ${testFile}: ${err.message}`));
                if (options.debug && err.stack) {
                    console.error(colors_1.chalk.gray(err.stack));
                }
                totalFailed++;
            }
        }
        console.log(colors_1.chalk.blue('\n' + '='.repeat(50)));
        console.log(colors_1.chalk.blue('Test run complete\n'));
    }
    catch (error) {
        const err = error;
        console.error(colors_1.chalk.red(`\n❌ Test error: ${err.message}\n`));
        if (options.debug && err.stack) {
            console.error(colors_1.chalk.gray(err.stack));
        }
        process.exit(1);
    }
}
/**
 * Show version
 */
function showVersion() {
    console.log(colors_1.chalk.blue(`🎯 FreeLang v${VERSION}`));
    console.log(colors_1.chalk.gray('API-First Language with Go-style Concurrency & OpenAPI Integration\n'));
}
/**
 * Show help
 */
function showHelp() {
    console.log(colors_1.chalk.blue(`
╔════════════════════════════════════════════════════╗
║         🎯 FreeLang CLI v${VERSION}                    ║
║  API-First Language with Concurrency & OpenAPI     ║
╚════════════════════════════════════════════════════╝
`));
    console.log(colors_1.chalk.bold('📖 사용법:\n'));
    console.log(colors_1.chalk.cyan('  freelang run <file>        .free 파일 실행'));
    console.log(colors_1.chalk.cyan('  freelang build <file>      바이트코드로 컴파일'));
    console.log(colors_1.chalk.cyan('  freelang test [dir]        테스트 실행'));
    console.log(colors_1.chalk.cyan('  freelang repl              REPL 모드 시작'));
    console.log(colors_1.chalk.cyan('  freelang --version         버전 확인'));
    console.log(colors_1.chalk.cyan('  freelang --help            도움말\n'));
    console.log(colors_1.chalk.bold('🎨 옵션:\n'));
    console.log(colors_1.chalk.gray('  --tokens                   토큰 출력'));
    console.log(colors_1.chalk.gray('  --ast                      AST 출력'));
    console.log(colors_1.chalk.gray('  --debug                    디버그 정보 출력'));
    console.log(colors_1.chalk.gray('  -o, --output <path>        출력 파일 경로\n'));
    console.log(colors_1.chalk.bold('📚 예시:\n'));
    console.log(colors_1.chalk.gray('  freelang run hello.free'));
    console.log(colors_1.chalk.gray('  freelang build app.free -o app.bc'));
    console.log(colors_1.chalk.gray('  freelang run app.free --tokens'));
    console.log(colors_1.chalk.gray('  freelang run app.free --ast\n'));
}
/**
 * Main CLI entry point
 */
async function main() {
    const program = new cli_1.CLIProgram('freelang', VERSION, 'API-First Language with Go-style Concurrency & OpenAPI Integration');
    program.option('-v, --version', '버전 표시');
    program.option('-h, --help', '도움말');
    // freelang run <file>
    program
        .command('run', '.free 파일 실행')
        .option('--tokens', '토큰 출력')
        .option('--ast', 'AST 출력')
        .option('--debug', '디버그 정보 출력')
        .action(async (args, options) => {
        if (args.length === 0) {
            console.error(colors_1.chalk.red('❌ 파일 경로를 지정해주세요: freelang run <file>'));
            process.exit(1);
        }
        await runProgram(args[0], options);
    });
    // freelang build <file>
    program
        .command('build', '바이트코드로 컴파일')
        .option('-o, --output', '출력 파일 경로')
        .option('--run', '컴파일 후 실행')
        .option('--debug', '디버그 정보 출력')
        .action(async (args, options) => {
        if (args.length === 0) {
            console.error(colors_1.chalk.red('❌ 파일 경로를 지정해주세요: freelang build <file>'));
            process.exit(1);
        }
        await buildProgram(args[0], options.output, options);
    });
    // freelang repl
    program
        .command('repl', 'REPL 모드 시작')
        .action(async () => {
        await startREPL();
    });
    // freelang test
    program
        .command('test', '테스트 실행 (@freelang/test)')
        .option('--pattern', '테스트 파일 패턴 (기본값: src)')
        .option('--debug', '디버그 정보 출력')
        .action(async (args, options) => {
        const pattern = args[0] || options.pattern || 'src';
        await runTests(pattern, options);
    });
    try {
        await program.parse(process.argv);
    }
    catch (error) {
        const err = error;
        console.error(colors_1.chalk.red(`\n❌ 오류: ${err.message}\n`));
        process.exit(1);
    }
}
// CLI 실행
main().catch((error) => {
    console.error(colors_1.chalk.red(`\n❌ 오류: ${error.message}\n`));
    process.exit(1);
});
//# sourceMappingURL=index.js.map