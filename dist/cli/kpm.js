#!/usr/bin/env node
"use strict";
/**
 * KPM - FreeLang Package Manager CLI
 * 명령어: kpm init, kpm install, kpm publish, etc.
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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fsExtra = __importStar(require("../utils/fs-extra"));
const path = __importStar(require("path"));
const cli_1 = __importDefault(require("../pkg/cli"));
const VERSION = '1.0.0';
class KPMCli {
    constructor(cwd = process.cwd()) {
        this.cwd = cwd;
        this.cli = new cli_1.default('registry.json');
    }
    /**
     * kpm init - 새로운 FreeLang 프로젝트 초기화
     */
    async init(projectName, options = {}) {
        const name = projectName || path.basename(this.cwd);
        console.log(`\n📦 KPM 프로젝트 초기화`);
        console.log(`프로젝트명: ${name}\n`);
        // 프로젝트 디렉토리 생성
        if (projectName && !fsExtra.existsSync(projectName)) {
            fsExtra.mkdirSync(projectName, { recursive: true });
            process.chdir(projectName);
        }
        // package.json 생성
        const result = this.cli.init(name, '1.0.0');
        if (result.success) {
            console.log(`✅ ${result.message}\n`);
            // 기본 파일 구조 생성
            this.createProjectStructure(name);
            console.log(`\n📂 생성된 구조:`);
            console.log(`  ${name}/`);
            console.log(`  ├── package.json`);
            console.log(`  ├── main.free`);
            console.log(`  ├── src/`);
            console.log(`  │   └── app.free`);
            console.log(`  └── tests/`);
            console.log(`      └── app.test.free\n`);
            console.log(`🚀 다음 단계:`);
            console.log(`  1. cd ${name}`);
            console.log(`  2. freelang run main.free\n`);
        }
        else {
            console.error(`❌ ${result.message}\n`);
            process.exit(1);
        }
    }
    /**
     * kpm install - 의존성 설치
     */
    async install(options = {}) {
        console.log(`\n📥 의존성 설치 중...\n`);
        const result = this.cli.install();
        if (result.success) {
            console.log(`✅ ${result.message}`);
            if (result.details) {
                console.log(`\n${result.details}`);
            }
        }
        else {
            console.error(`❌ ${result.message}`);
            process.exit(1);
        }
    }
    /**
     * kpm add - 패키지 추가
     */
    async add(packageName, version = 'latest', options = {}) {
        if (!packageName) {
            console.error('❌ 패키지 이름이 필요합니다\n');
            this.showUsage();
            process.exit(1);
        }
        const isDev = process.argv.includes('--dev');
        console.log(`\n➕ 패키지 추가: ${packageName}@${version} ${isDev ? '(dev)' : ''}\n`);
        const result = this.cli.add(packageName, version, isDev);
        if (result.success) {
            console.log(`✅ ${result.message}\n`);
        }
        else {
            console.error(`❌ ${result.message}\n`);
            process.exit(1);
        }
    }
    /**
     * kpm remove - 패키지 제거
     */
    async remove(packageName, options = {}) {
        if (!packageName) {
            console.error('❌ 패키지 이름이 필요합니다\n');
            this.showUsage();
            process.exit(1);
        }
        console.log(`\n❌ 패키지 제거: ${packageName}\n`);
        const result = this.cli.remove(packageName);
        if (result.success) {
            console.log(`✅ ${result.message}\n`);
        }
        else {
            console.error(`❌ ${result.message}\n`);
            process.exit(1);
        }
    }
    /**
     * kpm list - 설치된 패키지 목록
     */
    async list(options = {}) {
        console.log(`\n📦 설치된 패키지\n`);
        const result = this.cli.list();
        if (result.success) {
            console.log(`✅ ${result.message}`);
            if (result.packages && result.packages.length > 0) {
                result.packages.forEach(pkg => console.log(`  • ${pkg}`));
            }
            console.log();
        }
        else {
            console.error(`❌ ${result.message}\n`);
        }
    }
    /**
     * kpm search - 패키지 검색
     */
    async search(keyword, options = {}) {
        if (!keyword) {
            console.error('❌ 검색 키워드가 필요합니다\n');
            this.showUsage();
            process.exit(1);
        }
        console.log(`\n🔍 "${keyword}" 검색 중...\n`);
        const result = this.cli.search(keyword);
        if (result.success) {
            if (result.results.length === 0) {
                console.log(`일치하는 패키지가 없습니다\n`);
            }
            else {
                console.log(`✅ ${result.results.length}개 패키지 발견:\n`);
                result.results.forEach(pkg => console.log(`  • ${pkg}`));
                console.log();
            }
        }
        else {
            console.error(`❌ 검색 실패\n`);
        }
    }
    /**
     * kpm publish - 패키지 발행
     */
    async publish(options = {}) {
        console.log(`\n📤 패키지 발행 준비 중...\n`);
        const result = this.cli.publish();
        if (result.success) {
            console.log(`✅ ${result.message}\n`);
        }
        else {
            console.error(`❌ ${result.message}\n`);
            process.exit(1);
        }
    }
    /**
     * 기본 프로젝트 구조 생성
     */
    createProjectStructure(projectName) {
        // src 디렉토리
        if (!fsExtra.existsSync('src')) {
            fsExtra.mkdirSync('src', { recursive: true });
        }
        // tests 디렉토리
        if (!fsExtra.existsSync('tests')) {
            fsExtra.mkdirSync('tests', { recursive: true });
        }
        // main.free
        if (!fsExtra.existsSync('main.free')) {
            fsExtra.writeFileSync('main.free', `/**
 * ${projectName} - Main Entry Point
 */

fn main() {
  println("안녕하세요, FreeLang! 👋");
}
`);
        }
        // src/app.free
        if (!fsExtra.existsSync('src/app.free')) {
            fsExtra.writeFileSync('src/app.free', `/**
 * Application Logic
 */

struct App {
  name: string,
  version: string
}

fn newApp(name: string) -> App {
  App { name, version: "1.0.0" }
}
`);
        }
        // .gitignore
        if (!fsExtra.existsSync('.gitignore')) {
            fsExtra.writeFileSync('.gitignore', `node_modules/
dist/
*.js
*.map
.DS_Store
todo-data/
*.json.lock
`);
        }
        // README.md
        if (!fsExtra.existsSync('README.md')) {
            fsExtra.writeFileSync('README.md', `# ${projectName}

FreeLang로 만든 프로젝트

## 실행

\`\`\`bash
freelang run main.free
\`\`\`

## 의존성 관리

\`\`\`bash
kpm install    # 의존성 설치
kpm add pkg    # 패키지 추가
kpm publish    # 패키지 발행
\`\`\`
`);
        }
    }
    /**
     * 사용법 표시
     */
    showUsage() {
        console.log(`
KPM - FreeLang Package Manager v${VERSION}

📖 사용법:
  kpm init [프로젝트명]        새 프로젝트 초기화
  kpm install                  의존성 설치
  kpm add <패키지> [버전]      패키지 추가
  kpm remove <패키지>          패키지 제거
  kpm list                     설치된 패키지 목록
  kpm search <키워드>          패키지 검색
  kpm publish                  패키지 발행
  kpm --version                버전 확인
  kpm --help                   도움말

📚 예시:
  kpm init my-app              my-app 프로젝트 생성
  kpm add lodash@^4.17.0       lodash 패키지 추가
  kpm search api               'api' 키워드로 검색
  kpm install --save-dev       개발용 의존성 설치

💡 더 많은 정보: https://freelang.dev
`);
    }
}
/**
 * CLI 진입점
 */
async function main() {
    const args = process.argv.slice(2);
    // 플래그 처리
    if (args.includes('--version') || args.includes('-v')) {
        console.log(`KPM v${VERSION}`);
        process.exit(0);
    }
    if (args.includes('--help') || args.includes('-h') || args.length === 0) {
        const kpm = new KPMCli();
        kpm['showUsage']();
        process.exit(0);
    }
    const command = args[0];
    const params = args.slice(1);
    const kpm = new KPMCli();
    try {
        switch (command) {
            case 'init':
                await kpm.init(params[0]);
                break;
            case 'install':
                await kpm.install();
                break;
            case 'add':
                await kpm.add(params[0], params[1] || 'latest');
                break;
            case 'remove':
                await kpm.remove(params[0]);
                break;
            case 'list':
                await kpm.list();
                break;
            case 'search':
                await kpm.search(params[0]);
                break;
            case 'publish':
                await kpm.publish();
                break;
            default:
                console.error(`❌ 알 수 없는 명령어: ${command}\n`);
                kpm['showUsage']();
                process.exit(1);
        }
    }
    catch (error) {
        console.error(`❌ 오류: ${error.message}\n`);
        process.exit(1);
    }
}
main();
//# sourceMappingURL=kpm.js.map