"use strict";
/**
 * Package Management System for FreeLang
 * Handles package configuration and metadata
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
exports.Package = void 0;
exports.isValidVersion = isValidVersion;
exports.isValidVersionConstraint = isValidVersionConstraint;
exports.parseVersionConstraint = parseVersionConstraint;
exports.compareVersions = compareVersions;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
/**
 * Package class handles package configuration
 */
class Package {
    constructor(data, dir = '.') {
        this.data = data;
        this.dir = dir;
    }
    /**
     * Load package from package.json file
     */
    static load(dir = '.') {
        const filePath = path.join(dir, 'package.json');
        if (!fs.existsSync(filePath)) {
            throw new Error(`package.json not found at ${filePath}`);
        }
        const content = fs.readFileSync(filePath, 'utf-8');
        try {
            const data = JSON.parse(content);
            return new Package(data, dir);
        }
        catch (error) {
            throw new Error(`Failed to parse package.json: ${error.message}`);
        }
    }
    /**
     * Create a new package with default values
     */
    static create(name, version = '1.0.0', dir = '.') {
        const data = {
            name,
            version,
            description: '',
            main: 'index.free',
            files: ['src/', 'index.free'],
            dependencies: {},
            devDependencies: {},
            scripts: {},
            keywords: [],
            license: 'MIT'
        };
        return new Package(data, dir);
    }
    /**
     * Save package to package.json
     */
    save(dir = this.dir) {
        const filePath = path.join(dir, 'package.json');
        try {
            fs.writeFileSync(filePath, JSON.stringify(this.data, null, 2), 'utf-8');
        }
        catch (error) {
            throw new Error(`Failed to write package.json: ${error.message}`);
        }
    }
    /**
     * Get all dependencies (including dev)
     */
    getAllDependencies() {
        return {
            ...(this.data.dependencies || {}),
            ...(this.data.devDependencies || {})
        };
    }
    /**
     * Add dependency
     */
    addDependency(pkg, version, dev = false) {
        const depType = dev ? 'devDependencies' : 'dependencies';
        if (!this.data[depType]) {
            this.data[depType] = {};
        }
        this.data[depType][pkg] = version;
    }
    /**
     * Remove dependency
     */
    removeDependency(pkg, dev = false) {
        const depType = dev ? 'devDependencies' : 'dependencies';
        if (this.data[depType]) {
            delete this.data[depType][pkg];
        }
    }
    /**
     * Add script
     */
    addScript(name, command) {
        if (!this.data.scripts) {
            this.data.scripts = {};
        }
        this.data.scripts[name] = command;
    }
    /**
     * Validate package data
     */
    validate() {
        const errors = [];
        if (!this.data.name || this.data.name.trim() === '') {
            errors.push('Package name is required');
        }
        if (!this.data.version) {
            errors.push('Package version is required');
        }
        else if (!isValidVersion(this.data.version)) {
            errors.push(`Invalid version format: ${this.data.version}`);
        }
        const allDeps = this.getAllDependencies();
        for (const [pkg, version] of Object.entries(allDeps)) {
            if (!isValidVersionConstraint(version)) {
                errors.push(`Invalid version constraint for ${pkg}: ${version}`);
            }
        }
        return {
            valid: errors.length === 0,
            errors
        };
    }
    /**
     * Get package identifier
     */
    getIdentifier() {
        return `${this.data.name}@${this.data.version}`;
    }
}
exports.Package = Package;
/**
 * Check if version string is valid semantic version
 */
function isValidVersion(version) {
    const semverRegex = /^\d+\.\d+\.\d+(-[a-zA-Z0-9.-]*)?(\+[a-zA-Z0-9.-]*)?$/;
    return semverRegex.test(version);
}
/**
 * Check if version constraint is valid
 */
function isValidVersionConstraint(constraint) {
    // Allow: ^, ~, >, <, >=, <=, =, exact versions, or latest
    const validPatterns = [
        /^\^/, // ^1.2.3
        /^~/, // ~1.2.3
        /^>=/, // >=1.2.3
        /^<=/, // <=1.2.3
        /^>/, // >1.2.3
        /^</, // <1.2.3
        /^=/, // =1.2.3
        /^\*/, // *
        /^latest$/, // latest
        /^\d/ // 1.2.3
    ];
    return validPatterns.some(pattern => pattern.test(constraint));
}
/**
 * Parse version constraint to return matching versions
 */
function parseVersionConstraint(constraint, availableVersions) {
    if (constraint === '*' || constraint === 'latest') {
        return availableVersions.sort(compareVersions).slice(-1);
    }
    if (constraint.startsWith('^')) {
        // Caret: allows changes that don't modify the left-most non-zero digit
        const version = constraint.slice(1);
        return availableVersions.filter(v => {
            const matches = v.match(/^(\d+)\.(\d+)\.(\d+)/);
            const constraintMatches = version.match(/^(\d+)\.(\d+)\.(\d+)/);
            if (!matches || !constraintMatches)
                return false;
            const [, majorC, minorC, patchC] = constraintMatches;
            const [, majorV, minorV, patchV] = matches;
            if (majorC !== '0') {
                return majorV === majorC && compareVersions(v, version) >= 0;
            }
            else if (minorC !== '0') {
                return majorV === majorC && minorV === minorC && compareVersions(v, version) >= 0;
            }
            else {
                return compareVersions(v, version) === 0;
            }
        });
    }
    if (constraint.startsWith('~')) {
        // Tilde: allows patch-level changes
        const version = constraint.slice(1);
        return availableVersions.filter(v => {
            const matches = v.match(/^(\d+)\.(\d+)/);
            const constraintMatches = version.match(/^(\d+)\.(\d+)/);
            if (!matches || !constraintMatches)
                return false;
            const [, majorC, minorC] = constraintMatches;
            const [, majorV, minorV] = matches;
            return majorV === majorC && minorV === minorC && compareVersions(v, version) >= 0;
        });
    }
    // Handle >=, <=, >, <, =
    const match = constraint.match(/^(>=|<=|>|<|=)(.+)$/);
    if (match) {
        const [, operator, version] = match;
        return availableVersions.filter(v => {
            const cmp = compareVersions(v, version);
            switch (operator) {
                case '>=': return cmp >= 0;
                case '<=': return cmp <= 0;
                case '>': return cmp > 0;
                case '<': return cmp < 0;
                case '=': return cmp === 0;
                default: return false;
            }
        });
    }
    // Exact version
    return availableVersions.filter(v => v === constraint);
}
/**
 * Compare two versions: returns -1, 0, or 1
 */
function compareVersions(a, b) {
    const aParts = a.split('.').map(x => parseInt(x, 10));
    const bParts = b.split('.').map(x => parseInt(x, 10));
    for (let i = 0; i < Math.max(aParts.length, bParts.length); i++) {
        const aPart = aParts[i] || 0;
        const bPart = bParts[i] || 0;
        if (aPart > bPart)
            return 1;
        if (aPart < bPart)
            return -1;
    }
    return 0;
}
exports.default = Package;
//# sourceMappingURL=package.js.map