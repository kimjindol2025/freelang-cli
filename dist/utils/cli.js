"use strict";
/**
 * 간단한 CLI 프레임워크 (commander 대체)
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommandBuilder = exports.CLIProgram = void 0;
class CLIProgram {
    constructor(name, version, description) {
        this.commands = new Map();
        this.globalOptions = [];
        this.name = name;
        this.version = version;
        this.description = description;
    }
    /**
     * 전역 옵션 추가
     */
    option(flag, description) {
        this.globalOptions.push({ flag, description });
        return this;
    }
    /**
     * 버전 설정
     */
    setVersion(version) {
        this.version = version;
        return this;
    }
    /**
     * 명령 정의
     */
    command(name, description) {
        return new CommandBuilder(name, description, (cmd) => {
            this.commands.set(name, cmd);
        });
    }
    /**
     * 명령 실행
     */
    async parse(argv) {
        const args = argv.slice(2); // node와 스크립트 이름 제거
        // 플래그 처리
        if (this.hasFlag(args, '--version', '-v')) {
            console.log(`${this.name} v${this.version}`);
            return;
        }
        if (this.hasFlag(args, '--help', '-h') || args.length === 0) {
            this.showHelp();
            return;
        }
        // 명령 찾기
        const commandName = args[0];
        const command = this.commands.get(commandName);
        if (!command) {
            console.error(`Error: Unknown command '${commandName}'`);
            this.showHelp();
            process.exit(1);
        }
        // 옵션 파싱
        const options = this.parseOptions(args.slice(1), command.options);
        const commandArgs = this.getArguments(args.slice(1));
        // 명령 실행
        if (command.action) {
            await command.action(commandArgs, options);
        }
    }
    /**
     * 플래그 확인
     */
    hasFlag(args, ...flags) {
        return args.some((arg) => flags.includes(arg));
    }
    /**
     * 옵션 파싱
     */
    parseOptions(args, options) {
        const result = {};
        // 기본값 설정
        options.forEach((opt) => {
            const key = this.flagToKey(opt.flag);
            result[key] = opt.defaultValue ?? false;
        });
        // 인자에서 옵션 찾기
        for (let i = 0; i < args.length; i++) {
            const arg = args[i];
            if (arg.startsWith('--')) {
                // Long option
                const [key, value] = arg.substring(2).split('=');
                result[key] = value ?? true;
            }
            else if (arg.startsWith('-') && arg.length > 1) {
                // Short option
                const key = arg.substring(1);
                result[key] = true;
            }
        }
        return result;
    }
    /**
     * 플래그를 키로 변환
     */
    flagToKey(flag) {
        return flag.replace(/^-+/, '').split(',')[0].trim();
    }
    /**
     * 인자 추출 (옵션 제외)
     */
    getArguments(args) {
        return args.filter((arg) => !arg.startsWith('-'));
    }
    /**
     * 도움말 표시
     */
    showHelp() {
        console.log(`
Usage: ${this.name} [options] [command]

${this.description}

Options:`);
        this.globalOptions.forEach((opt) => {
            console.log(`  ${opt.flag.padEnd(20)} ${opt.description}`);
        });
        if (this.commands.size > 0) {
            console.log('\nCommands:');
            this.commands.forEach((cmd) => {
                console.log(`  ${cmd.name.padEnd(20)} ${cmd.description}`);
            });
        }
        console.log();
    }
}
exports.CLIProgram = CLIProgram;
/**
 * 명령 빌더
 */
class CommandBuilder {
    constructor(name, description, register) {
        this.name = name;
        this.description = description;
        this.register = register;
        this.options = [];
    }
    /**
     * 옵션 추가
     */
    option(flag, description, defaultValue) {
        this.options.push({ flag, description, defaultValue });
        return this;
    }
    /**
     * 액션 정의
     */
    action(fn) {
        this.actionFn = fn;
        this.register({
            name: this.name,
            description: this.description,
            options: this.options,
            action: this.actionFn,
        });
    }
}
exports.CommandBuilder = CommandBuilder;
exports.default = CLIProgram;
//# sourceMappingURL=cli.js.map