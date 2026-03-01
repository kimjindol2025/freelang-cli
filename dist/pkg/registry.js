"use strict";
/**
 * Package Registry Management for FreeLang Package Manager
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
exports.PackageRegistry = void 0;
const fs = __importStar(require("fs"));
/**
 * PackageRegistry manages package metadata and versions
 */
class PackageRegistry {
    constructor(registryPath = 'registry.json') {
        this.registryPath = registryPath;
        this.data = {
            packages: {},
            lastUpdated: Date.now()
        };
    }
    /**
     * Load registry from file
     */
    load() {
        if (fs.existsSync(this.registryPath)) {
            try {
                const content = fs.readFileSync(this.registryPath, 'utf-8');
                this.data = JSON.parse(content);
            }
            catch (error) {
                console.error(`Failed to load registry: ${error.message}`);
                this.data = {
                    packages: {},
                    lastUpdated: Date.now()
                };
            }
        }
    }
    /**
     * Save registry to file
     */
    save() {
        this.data.lastUpdated = Date.now();
        try {
            fs.writeFileSync(this.registryPath, JSON.stringify(this.data, null, 2), 'utf-8');
        }
        catch (error) {
            throw new Error(`Failed to save registry: ${error.message}`);
        }
    }
    /**
     * Register new package
     */
    registerPackage(name, version, metadata) {
        if (!this.data.packages[name]) {
            this.data.packages[name] = {
                name,
                versions: [version],
                latest: version,
                created: Date.now(),
                updated: Date.now(),
                ...metadata
            };
        }
        else {
            const pkg = this.data.packages[name];
            pkg.updated = Date.now();
            if (!pkg.versions.includes(version)) {
                pkg.versions.push(version);
            }
            pkg.latest = this.getLatestVersion(pkg.versions);
            if (metadata) {
                Object.assign(pkg, metadata);
            }
        }
    }
    /**
     * Publish new version
     */
    publishVersion(name, version, metadata) {
        this.registerPackage(name, version, metadata);
        this.save();
    }
    /**
     * Get package metadata
     */
    getPackage(name) {
        return this.data.packages[name];
    }
    /**
     * Get all versions of a package
     */
    getVersions(name) {
        const pkg = this.data.packages[name];
        return pkg ? pkg.versions : [];
    }
    /**
     * Get latest version
     */
    getLatestVersion(versions) {
        if (versions.length === 0)
            return '';
        return versions.sort((a, b) => {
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
        })[versions.length - 1];
    }
    /**
     * Search packages by keyword
     */
    search(keyword) {
        const results = [];
        for (const pkg of Object.values(this.data.packages)) {
            if (pkg.name.includes(keyword) ||
                (pkg.description && pkg.description.toLowerCase().includes(keyword.toLowerCase())) ||
                (pkg.keywords && pkg.keywords && pkg.keywords.some((kw) => kw.includes(keyword)))) {
                results.push(pkg);
            }
        }
        return results;
    }
    /**
     * Check if package exists
     */
    exists(name) {
        return name in this.data.packages;
    }
    /**
     * Get all packages
     */
    getAllPackages() {
        return Object.values(this.data.packages);
    }
    /**
     * Get registry statistics
     */
    getStats() {
        let totalVersions = 0;
        for (const pkg of Object.values(this.data.packages)) {
            totalVersions += pkg.versions.length;
        }
        return {
            totalPackages: Object.keys(this.data.packages).length,
            totalVersions,
            lastUpdated: this.data.lastUpdated
        };
    }
    /**
     * Export registry data
     */
    export() {
        return JSON.parse(JSON.stringify(this.data));
    }
    /**
     * Import registry data
     */
    import(data) {
        this.data = JSON.parse(JSON.stringify(data));
    }
    /**
     * Add keywords to package
     */
    addKeywords(name, keywords) {
        const pkg = this.data.packages[name];
        if (pkg) {
            pkg.keywords = Array.from(new Set([...(pkg.keywords || []), ...keywords]));
        }
    }
    /**
     * Increment download count
     */
    recordDownload(name, count = 1) {
        const pkg = this.data.packages[name];
        if (pkg) {
            pkg.downloads = (pkg.downloads || 0) + count;
        }
    }
}
exports.PackageRegistry = PackageRegistry;
exports.default = PackageRegistry;
//# sourceMappingURL=registry.js.map