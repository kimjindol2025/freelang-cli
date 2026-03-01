/**
 * fs-extra 유틸리티 (Node.js fs 모듈 확장)
 *
 * 파일/디렉토리 작업을 쉽게 하기 위한 헬퍼 함수들
 */
import * as fs from 'fs';
/**
 * 파일 읽기 (동기)
 */
export declare function readFileSync(filePath: string, encoding?: BufferEncoding): string;
/**
 * 파일 쓰기 (동기)
 */
export declare function writeFileSync(filePath: string, data: string | Buffer, encoding?: BufferEncoding): void;
/**
 * 파일 존재 여부 확인
 */
export declare function existsSync(filePath: string): boolean;
/**
 * 파일/디렉토리 정보 조회
 */
export declare function statSync(filePath: string): fs.Stats;
/**
 * 디렉토리 생성 (재귀적)
 */
export declare function ensureDirSync(dirPath: string): void;
/**
 * 디렉토리 생성 (Node.js fs와 호환)
 */
export declare function mkdirSync(dirPath: string, options?: {
    recursive?: boolean;
    mode?: number;
}): string | undefined;
/**
 * 디렉토리 삭제 (재귀적)
 */
export declare function removeSync(filePath: string): void;
/**
 * 파일/디렉토리 복사 (재귀적)
 */
export declare function copySync(src: string, dest: string): void;
/**
 * 파일 목록 조회 (재귀적)
 */
export declare function readdirSync(dirPath: string): string[];
/**
 * JSON 파일 읽기
 */
export declare function readJsonSync<T = any>(filePath: string): T;
/**
 * JSON 파일 쓰기
 */
export declare function writeJsonSync(filePath: string, data: any, pretty?: boolean): void;
/**
 * 경로가 존재하는지 확인
 */
export declare function pathExistsSync(filePath: string): boolean;
/**
 * 디렉토리인지 확인
 */
export declare function isDirSync(filePath: string): boolean;
/**
 * 파일인지 확인
 */
export declare function isFileSync(filePath: string): boolean;
/**
 * 파일 크기 조회 (바이트)
 */
export declare function getSizeSync(filePath: string): number;
/**
 * 비동기 함수들
 */
/**
 * 파일 읽기 (비동기)
 */
export declare function readFile(filePath: string, encoding?: BufferEncoding): Promise<string>;
/**
 * 파일 쓰기 (비동기)
 */
export declare function writeFile(filePath: string, data: string | Buffer, encoding?: BufferEncoding): Promise<void>;
/**
 * 디렉토리 생성 (비동기, 재귀적)
 */
export declare function ensureDir(dirPath: string): Promise<void>;
/**
 * 디렉토리 삭제 (비동기, 재귀적)
 */
export declare function remove(filePath: string): Promise<void>;
declare const _default: {
    readFileSync: typeof readFileSync;
    writeFileSync: typeof writeFileSync;
    existsSync: typeof existsSync;
    statSync: typeof statSync;
    ensureDirSync: typeof ensureDirSync;
    removeSync: typeof removeSync;
    copySync: typeof copySync;
    readdirSync: typeof readdirSync;
    readJsonSync: typeof readJsonSync;
    writeJsonSync: typeof writeJsonSync;
    pathExistsSync: typeof pathExistsSync;
    isDirSync: typeof isDirSync;
    isFileSync: typeof isFileSync;
    getSizeSync: typeof getSizeSync;
    readFile: typeof readFile;
    writeFile: typeof writeFile;
    ensureDir: typeof ensureDir;
    remove: typeof remove;
};
export default _default;
//# sourceMappingURL=fs-extra.d.ts.map