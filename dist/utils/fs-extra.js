"use strict";
/**
 * fs-extra 유틸리티 (Node.js fs 모듈 확장)
 *
 * 파일/디렉토리 작업을 쉽게 하기 위한 헬퍼 함수들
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
exports.readFileSync = readFileSync;
exports.writeFileSync = writeFileSync;
exports.existsSync = existsSync;
exports.statSync = statSync;
exports.ensureDirSync = ensureDirSync;
exports.mkdirSync = mkdirSync;
exports.removeSync = removeSync;
exports.copySync = copySync;
exports.readdirSync = readdirSync;
exports.readJsonSync = readJsonSync;
exports.writeJsonSync = writeJsonSync;
exports.pathExistsSync = pathExistsSync;
exports.isDirSync = isDirSync;
exports.isFileSync = isFileSync;
exports.getSizeSync = getSizeSync;
exports.readFile = readFile;
exports.writeFile = writeFile;
exports.ensureDir = ensureDir;
exports.remove = remove;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
/**
 * 파일 읽기 (동기)
 */
function readFileSync(filePath, encoding = 'utf-8') {
    return fs.readFileSync(filePath, encoding);
}
/**
 * 파일 쓰기 (동기)
 */
function writeFileSync(filePath, data, encoding = 'utf-8') {
    ensureDirSync(path.dirname(filePath));
    fs.writeFileSync(filePath, data, encoding);
}
/**
 * 파일 존재 여부 확인
 */
function existsSync(filePath) {
    return fs.existsSync(filePath);
}
/**
 * 파일/디렉토리 정보 조회
 */
function statSync(filePath) {
    return fs.statSync(filePath);
}
/**
 * 디렉토리 생성 (재귀적)
 */
function ensureDirSync(dirPath) {
    if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
    }
}
/**
 * 디렉토리 생성 (Node.js fs와 호환)
 */
function mkdirSync(dirPath, options) {
    return fs.mkdirSync(dirPath, options);
}
/**
 * 디렉토리 삭제 (재귀적)
 */
function removeSync(filePath) {
    if (!fs.existsSync(filePath)) {
        return;
    }
    const stats = fs.statSync(filePath);
    if (stats.isDirectory()) {
        const files = fs.readdirSync(filePath);
        files.forEach((file) => {
            removeSync(path.join(filePath, file));
        });
        fs.rmdirSync(filePath);
    }
    else {
        fs.unlinkSync(filePath);
    }
}
/**
 * 파일/디렉토리 복사 (재귀적)
 */
function copySync(src, dest) {
    const stats = fs.statSync(src);
    if (stats.isDirectory()) {
        // 디렉토리 복사
        ensureDirSync(dest);
        const files = fs.readdirSync(src);
        files.forEach((file) => {
            copySync(path.join(src, file), path.join(dest, file));
        });
    }
    else {
        // 파일 복사
        ensureDirSync(path.dirname(dest));
        fs.copyFileSync(src, dest);
    }
}
/**
 * 파일 목록 조회 (재귀적)
 */
function readdirSync(dirPath) {
    return fs.readdirSync(dirPath);
}
/**
 * JSON 파일 읽기
 */
function readJsonSync(filePath) {
    const content = readFileSync(filePath, 'utf-8');
    return JSON.parse(content);
}
/**
 * JSON 파일 쓰기
 */
function writeJsonSync(filePath, data, pretty = true) {
    const content = pretty ? JSON.stringify(data, null, 2) : JSON.stringify(data);
    writeFileSync(filePath, content, 'utf-8');
}
/**
 * 경로가 존재하는지 확인
 */
function pathExistsSync(filePath) {
    return fs.existsSync(filePath);
}
/**
 * 디렉토리인지 확인
 */
function isDirSync(filePath) {
    if (!fs.existsSync(filePath)) {
        return false;
    }
    return fs.statSync(filePath).isDirectory();
}
/**
 * 파일인지 확인
 */
function isFileSync(filePath) {
    if (!fs.existsSync(filePath)) {
        return false;
    }
    return fs.statSync(filePath).isFile();
}
/**
 * 파일 크기 조회 (바이트)
 */
function getSizeSync(filePath) {
    if (!fs.existsSync(filePath)) {
        return 0;
    }
    return fs.statSync(filePath).size;
}
/**
 * 비동기 함수들
 */
/**
 * 파일 읽기 (비동기)
 */
async function readFile(filePath, encoding = 'utf-8') {
    return new Promise((resolve, reject) => {
        fs.readFile(filePath, encoding, (err, data) => {
            if (err)
                reject(err);
            else
                resolve(data);
        });
    });
}
/**
 * 파일 쓰기 (비동기)
 */
async function writeFile(filePath, data, encoding = 'utf-8') {
    return new Promise((resolve, reject) => {
        ensureDirSync(path.dirname(filePath));
        fs.writeFile(filePath, data, encoding, (err) => {
            if (err)
                reject(err);
            else
                resolve();
        });
    });
}
/**
 * 디렉토리 생성 (비동기, 재귀적)
 */
async function ensureDir(dirPath) {
    return new Promise((resolve, reject) => {
        fs.mkdir(dirPath, { recursive: true }, (err) => {
            if (err)
                reject(err);
            else
                resolve();
        });
    });
}
/**
 * 디렉토리 삭제 (비동기, 재귀적)
 */
async function remove(filePath) {
    return new Promise((resolve, reject) => {
        if (!fs.existsSync(filePath)) {
            resolve();
            return;
        }
        const stats = fs.statSync(filePath);
        if (stats.isDirectory()) {
            fs.rmdir(filePath, { recursive: true }, (err) => {
                if (err)
                    reject(err);
                else
                    resolve();
            });
        }
        else {
            fs.unlink(filePath, (err) => {
                if (err)
                    reject(err);
                else
                    resolve();
            });
        }
    });
}
exports.default = {
    // 동기 함수들
    readFileSync,
    writeFileSync,
    existsSync,
    statSync,
    ensureDirSync,
    removeSync,
    copySync,
    readdirSync,
    readJsonSync,
    writeJsonSync,
    pathExistsSync,
    isDirSync,
    isFileSync,
    getSizeSync,
    // 비동기 함수들
    readFile,
    writeFile,
    ensureDir,
    remove,
};
//# sourceMappingURL=fs-extra.js.map