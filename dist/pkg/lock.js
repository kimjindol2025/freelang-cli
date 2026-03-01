"use strict";
/**
 * Lock File Management for FreeLang Package Manager
 * Ensures reproducible installs with locked versions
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
exports.LockFileManager = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const crypto = __importStar(require("crypto"));
/**
 * LockFileManager handles package-lock.json operations
 */
class LockFileManager {
    constructor(dir = '.') {
        this.lockPath = path.join(dir, 'package-lock.json');
        this.data = {
            lockfileVersion: 2,
            packages: {},
            dependencies: {},
            timestamp: Date.now()
        };
    }
    /**
     * Load existing lock file
     */
    load() {
        if (!fs.existsSync(this.lockPath)) {
            throw new Error(`Lock file not found: ${this.lockPath}`);
        }
        try {
            const content = fs.readFileSync(this.lockPath, 'utf-8');
            this.data = JSON.parse(content);
            return this.data;
        }
        catch (error) {
            throw new Error(`Failed to parse lock file: ${error.message}`);
        }
    }
    /**
     * Save lock file
     */
    save() {
        this.data.timestamp = Date.now();
        this.data.hash = this.calculateHash();
        try {
            fs.writeFileSync(this.lockPath, JSON.stringify(this.data, null, 2), 'utf-8');
        }
        catch (error) {
            throw new Error(`Failed to write lock file: ${error.message}`);
        }
    }
    /**
     * Add package to lock file
     */
    addPackage(name, version, resolved, dependencies) {
        const key = `node_modules/${name}`;
        this.data.packages[key] = {
            version,
            resolved,
            dependencies,
            hash: this.hashPackage(name, version)
        };
        if (!this.data.dependencies[name]) {
            this.data.dependencies[name] = version;
        }
    }
    /**
     * Get package from lock
     */
    getPackage(name) {
        const key = `node_modules/${name}`;
        return this.data.packages[key];
    }
    /**
     * Check if package exists in lock
     */
    hasPackage(name) {
        return this.getPackage(name) !== undefined;
    }
    /**
     * Verify lock file integrity
     */
    verify() {
        const errors = [];
        if (!this.data.lockfileVersion) {
            errors.push('Missing lockfileVersion');
        }
        if (!this.data.packages) {
            errors.push('Missing packages section');
        }
        if (!this.data.dependencies) {
            errors.push('Missing dependencies section');
        }
        // Verify package hashes
        for (const [key, pkg] of Object.entries(this.data.packages || {})) {
            const name = key.replace('node_modules/', '');
            const expectedHash = this.hashPackage(name, pkg.version);
            if (pkg.hash && pkg.hash !== expectedHash) {
                errors.push(`Hash mismatch for ${name}@${pkg.version}`);
            }
        }
        return {
            valid: errors.length === 0,
            errors
        };
    }
    /**
     * Calculate hash of lock file contents
     */
    calculateHash() {
        const content = JSON.stringify({
            packages: this.data.packages,
            dependencies: this.data.dependencies
        });
        return crypto
            .createHash('sha256')
            .update(content)
            .digest('hex')
            .slice(0, 16);
    }
    /**
     * Hash a package version
     */
    hashPackage(name, version) {
        return crypto
            .createHash('sha256')
            .update(`${name}@${version}`)
            .digest('hex')
            .slice(0, 16);
    }
    /**
     * Clear lock file
     */
    clear() {
        this.data = {
            lockfileVersion: 2,
            packages: {},
            dependencies: {},
            timestamp: Date.now()
        };
    }
    /**
     * Get lock file summary
     */
    getSummary() {
        const total = Object.keys(this.data.packages).length;
        const direct = Object.keys(this.data.dependencies).length;
        const transitive = total - direct;
        return { total, direct, transitive };
    }
}
exports.LockFileManager = LockFileManager;
exports.default = LockFileManager;
//# sourceMappingURL=lock.js.map