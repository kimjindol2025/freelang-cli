/**
 * Semantic Versioning 유틸리티 (semver 대체)
 * https://semver.org/
 */
export interface Version {
    major: number;
    minor: number;
    patch: number;
    prerelease?: string;
    metadata?: string;
}
/**
 * 버전 문자열 파싱
 */
export declare function parse(version: string): Version;
/**
 * 버전 문자열로 변환
 */
export declare function stringify(ver: Version): string;
/**
 * 두 버전 비교
 * @returns 음수 (a < b), 0 (a === b), 양수 (a > b)
 */
export declare function compare(a: string, b: string): number;
/**
 * 버전 비교 헬퍼
 */
export declare function gt(a: string, b: string): boolean;
export declare function gte(a: string, b: string): boolean;
export declare function lt(a: string, b: string): boolean;
export declare function lte(a: string, b: string): boolean;
export declare function eq(a: string, b: string): boolean;
export declare function neq(a: string, b: string): boolean;
/**
 * 범위 검증
 * 예: "^1.2.3", "~1.2.3", "1.2.x", "1.2.3"
 */
export declare function satisfies(version: string, range: string): boolean;
/**
 * 유효한 버전 확인
 */
export declare function valid(version: string): boolean;
declare const _default: {
    parse: typeof parse;
    stringify: typeof stringify;
    compare: typeof compare;
    gt: typeof gt;
    gte: typeof gte;
    lt: typeof lt;
    lte: typeof lte;
    eq: typeof eq;
    neq: typeof neq;
    satisfies: typeof satisfies;
    valid: typeof valid;
};
export default _default;
//# sourceMappingURL=semver.d.ts.map