/**
 * 간단한 CLI 프레임워크 (commander 대체)
 */
export interface CommandAction {
    (args: string[], options: Record<string, any>): void | Promise<void>;
}
export interface CommandDefinition {
    name: string;
    description: string;
    options: Array<{
        flag: string;
        description: string;
        defaultValue?: any;
    }>;
    action?: CommandAction;
}
export declare class CLIProgram {
    private name;
    private version;
    private description;
    private commands;
    private globalOptions;
    constructor(name: string, version: string, description: string);
    /**
     * 전역 옵션 추가
     */
    option(flag: string, description: string): this;
    /**
     * 버전 설정
     */
    setVersion(version: string): this;
    /**
     * 명령 정의
     */
    command(name: string, description: string): CommandBuilder;
    /**
     * 명령 실행
     */
    parse(argv: string[]): Promise<void>;
    /**
     * 플래그 확인
     */
    private hasFlag;
    /**
     * 옵션 파싱
     */
    private parseOptions;
    /**
     * 플래그를 키로 변환
     */
    private flagToKey;
    /**
     * 인자 추출 (옵션 제외)
     */
    private getArguments;
    /**
     * 도움말 표시
     */
    private showHelp;
}
/**
 * 명령 빌더
 */
export declare class CommandBuilder {
    private name;
    private description;
    private register;
    private options;
    private actionFn?;
    constructor(name: string, description: string, register: (cmd: CommandDefinition) => void);
    /**
     * 옵션 추가
     */
    option(flag: string, description: string, defaultValue?: any): this;
    /**
     * 액션 정의
     */
    action(fn: CommandAction): void;
}
export default CLIProgram;
//# sourceMappingURL=cli.d.ts.map