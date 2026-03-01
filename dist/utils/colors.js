"use strict";
/**
 * 터미널 컬러 유틸리티 (chalk 대체)
 * ANSI escape codes 사용
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.chalk = void 0;
// ANSI Color Codes
const colors = {
    reset: '\x1b[0m',
    bold: '\x1b[1m',
    dim: '\x1b[2m',
    italic: '\x1b[3m',
    underline: '\x1b[4m',
    // Foreground colors
    black: '\x1b[30m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m',
    white: '\x1b[37m',
    gray: '\x1b[90m',
    // Bright foreground colors
    brightRed: '\x1b[91m',
    brightGreen: '\x1b[92m',
    brightYellow: '\x1b[93m',
    brightBlue: '\x1b[94m',
    brightMagenta: '\x1b[95m',
    brightCyan: '\x1b[96m',
    brightWhite: '\x1b[97m',
    // Background colors
    bgBlack: '\x1b[40m',
    bgRed: '\x1b[41m',
    bgGreen: '\x1b[42m',
    bgYellow: '\x1b[43m',
    bgBlue: '\x1b[44m',
    bgMagenta: '\x1b[45m',
    bgCyan: '\x1b[46m',
    bgWhite: '\x1b[47m',
};
/**
 * 문자열에 스타일 적용
 */
function applyStyle(str, ...codes) {
    if (process.env.NO_COLOR) {
        return str;
    }
    return codes.join('') + str + colors.reset;
}
/**
 * Chalk-like API
 */
exports.chalk = {
    reset: (str) => applyStyle(str, colors.reset),
    bold: (str) => applyStyle(str, colors.bold),
    dim: (str) => applyStyle(str, colors.dim),
    italic: (str) => applyStyle(str, colors.italic),
    underline: (str) => applyStyle(str, colors.underline),
    // Colors
    black: (str) => applyStyle(str, colors.black),
    red: (str) => applyStyle(str, colors.red),
    green: (str) => applyStyle(str, colors.green),
    yellow: (str) => applyStyle(str, colors.yellow),
    blue: (str) => applyStyle(str, colors.blue),
    magenta: (str) => applyStyle(str, colors.magenta),
    cyan: (str) => applyStyle(str, colors.cyan),
    white: (str) => applyStyle(str, colors.white),
    gray: (str) => applyStyle(str, colors.gray),
    // Bright colors
    brightRed: (str) => applyStyle(str, colors.brightRed),
    brightGreen: (str) => applyStyle(str, colors.brightGreen),
    brightYellow: (str) => applyStyle(str, colors.brightYellow),
    brightBlue: (str) => applyStyle(str, colors.brightBlue),
    // Chainable API
    boldRed: (str) => applyStyle(str, colors.bold, colors.red),
    boldGreen: (str) => applyStyle(str, colors.bold, colors.green),
    boldYellow: (str) => applyStyle(str, colors.bold, colors.yellow),
    boldBlue: (str) => applyStyle(str, colors.bold, colors.blue),
    boldCyan: (str) => applyStyle(str, colors.bold, colors.cyan),
};
exports.default = exports.chalk;
//# sourceMappingURL=colors.js.map