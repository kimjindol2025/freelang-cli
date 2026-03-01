"use strict";
/**
 * Semantic Versioning 유틸리티 (semver 대체)
 * https://semver.org/
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.parse = parse;
exports.stringify = stringify;
exports.compare = compare;
exports.gt = gt;
exports.gte = gte;
exports.lt = lt;
exports.lte = lte;
exports.eq = eq;
exports.neq = neq;
exports.satisfies = satisfies;
exports.valid = valid;
/**
 * 버전 문자열 파싱
 */
function parse(version) {
    const regex = /^(\d+)\.(\d+)\.(\d+)(?:-([a-zA-Z0-9.-]+))?(?:\+([a-zA-Z0-9.-]+))?$/;
    const match = version.trim().match(regex);
    if (!match) {
        throw new Error(`Invalid version: ${version}`);
    }
    return {
        major: parseInt(match[1], 10),
        minor: parseInt(match[2], 10),
        patch: parseInt(match[3], 10),
        prerelease: match[4],
        metadata: match[5],
    };
}
/**
 * 버전 문자열로 변환
 */
function stringify(ver) {
    let str = `${ver.major}.${ver.minor}.${ver.patch}`;
    if (ver.prerelease) {
        str += `-${ver.prerelease}`;
    }
    if (ver.metadata) {
        str += `+${ver.metadata}`;
    }
    return str;
}
/**
 * 두 버전 비교
 * @returns 음수 (a < b), 0 (a === b), 양수 (a > b)
 */
function compare(a, b) {
    const verA = parse(a);
    const verB = parse(b);
    // Major 비교
    if (verA.major !== verB.major) {
        return verA.major - verB.major;
    }
    // Minor 비교
    if (verA.minor !== verB.minor) {
        return verA.minor - verB.minor;
    }
    // Patch 비교
    if (verA.patch !== verB.patch) {
        return verA.patch - verB.patch;
    }
    // Prerelease 비교
    if (verA.prerelease && !verB.prerelease)
        return -1;
    if (!verA.prerelease && verB.prerelease)
        return 1;
    if (verA.prerelease && verB.prerelease) {
        return verA.prerelease.localeCompare(verB.prerelease);
    }
    return 0;
}
/**
 * 버전 비교 헬퍼
 */
function gt(a, b) {
    return compare(a, b) > 0;
}
function gte(a, b) {
    return compare(a, b) >= 0;
}
function lt(a, b) {
    return compare(a, b) < 0;
}
function lte(a, b) {
    return compare(a, b) <= 0;
}
function eq(a, b) {
    return compare(a, b) === 0;
}
function neq(a, b) {
    return compare(a, b) !== 0;
}
/**
 * 범위 검증
 * 예: "^1.2.3", "~1.2.3", "1.2.x", "1.2.3"
 */
function satisfies(version, range) {
    const ver = parse(version);
    // Exact match
    if (range === version) {
        return true;
    }
    // Caret (^): 호환성 버전
    // ^1.2.3 := >=1.2.3 <2.0.0
    if (range.startsWith('^')) {
        const minVersion = parse(range.substring(1));
        if (ver.major !== minVersion.major) {
            return ver.major > minVersion.major && ver.major < minVersion.major + 1;
        }
        return compare(version, range.substring(1)) >= 0;
    }
    // Tilde (~): 마이너 버전 호환
    // ~1.2.3 := >=1.2.3 <1.3.0
    if (range.startsWith('~')) {
        const minVersion = parse(range.substring(1));
        if (ver.major !== minVersion.major || ver.minor !== minVersion.minor) {
            return false;
        }
        return compare(version, range.substring(1)) >= 0;
    }
    // 와일드카드
    if (range.includes('x') || range.includes('*')) {
        const parts = range.split('.');
        const verParts = [ver.major, ver.minor, ver.patch];
        for (let i = 0; i < parts.length; i++) {
            if (parts[i] === 'x' || parts[i] === '*') {
                return true;
            }
            if (parseInt(parts[i], 10) !== verParts[i]) {
                return false;
            }
        }
        return true;
    }
    // 범위 (>, >=, <, <=, =)
    const rangeMatch = range.match(/^(>=?|<=?|=)?(.+)$/);
    if (rangeMatch) {
        const operator = rangeMatch[1] || '=';
        const targetVersion = rangeMatch[2];
        switch (operator) {
            case '>':
                return gt(version, targetVersion);
            case '>=':
                return gte(version, targetVersion);
            case '<':
                return lt(version, targetVersion);
            case '<=':
                return lte(version, targetVersion);
            case '=':
                return eq(version, targetVersion);
        }
    }
    return false;
}
/**
 * 유효한 버전 확인
 */
function valid(version) {
    try {
        parse(version);
        return true;
    }
    catch {
        return false;
    }
}
exports.default = {
    parse,
    stringify,
    compare,
    gt,
    gte,
    lt,
    lte,
    eq,
    neq,
    satisfies,
    valid,
};
//# sourceMappingURL=semver.js.map