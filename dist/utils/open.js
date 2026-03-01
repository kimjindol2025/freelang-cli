"use strict";
/**
 * URL/파일을 기본 애플리케이션으로 열기 (open 패키지 대체)
 * 지원 플랫폼: Windows, macOS, Linux
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.open = open;
exports.openBrowser = openBrowser;
const child_process_1 = require("child_process");
/**
 * 파일 또는 URL을 기본 애플리케이션으로 열기
 */
async function open(target, options) {
    const opts = {
        wait: false,
        allowNonExistent: false,
        ...options,
    };
    if (!target || typeof target !== 'string') {
        throw new Error('Target must be a string');
    }
    // 플랫폼별 명령어 결정
    let command = '';
    const platform = process.platform;
    if (platform === 'darwin') {
        // macOS
        command = opts.app ? `open -a "${opts.app}"` : 'open';
        command += ` "${target}"`;
    }
    else if (platform === 'win32') {
        // Windows
        command = `start "" "${target}"`;
    }
    else {
        // Linux 및 기타
        const apps = opts.app
            ? Array.isArray(opts.app)
                ? opts.app
                : [opts.app]
            : ['xdg-open', 'gnome-open', 'kde-open'];
        let found = false;
        for (const app of apps) {
            try {
                (0, child_process_1.execSync)(`which ${app}`, { stdio: 'ignore' });
                command = `${app} "${target}"`;
                found = true;
                break;
            }
            catch {
                // Continue to next app
            }
        }
        if (!found) {
            if (!opts.allowNonExistent) {
                throw new Error(`No application found to open the target. Tried: ${apps.join(', ')}`);
            }
            return;
        }
    }
    // 명령 실행
    try {
        (0, child_process_1.execSync)(command, { stdio: 'inherit' });
    }
    catch (err) {
        if (!opts.allowNonExistent) {
            throw err;
        }
    }
}
/**
 * 브라우저에서 URL 열기 (편의 함수)
 */
async function openBrowser(url) {
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = `http://${url}`;
    }
    await open(url);
}
exports.default = {
    open,
    openBrowser,
};
//# sourceMappingURL=open.js.map