"use strict";
/**
 * CLI Commands for FreeLang Package Manager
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
exports.PackageManagerCLI = void 0;
const fs = __importStar(require("fs"));
const package_1 = require("./package");
const resolver_1 = require("./resolver");
const lock_1 = require("./lock");
const registry_1 = require("./registry");
const installer_1 = require("./installer");
class PackageManagerCLI {
    constructor(registryPath = 'registry.json') {
        this.pkg = null;
        this.registry = new registry_1.PackageRegistry(registryPath);
        this.installer = new installer_1.PackageInstaller();
        this.lockManager = new lock_1.LockFileManager('.');
    }
    /**
     * Initialize new package
     */
    init(name, version = '1.0.0') {
        try {
            if (fs.existsSync('package.json')) {
                return { success: false, message: 'package.json already exists' };
            }
            this.pkg = package_1.Package.create(name, version);
            this.pkg.save();
            return { success: true, message: `Created package.json for ${name}@${version}` };
        }
        catch (error) {
            return { success: false, message: error.message };
        }
    }
    /**
     * Install dependencies
     */
    install() {
        try {
            if (!this.pkg) {
                this.pkg = package_1.Package.load();
            }
            const allDeps = this.pkg.getAllDependencies();
            const result = this.installer.install(allDeps);
            if (result.success) {
                return {
                    success: true,
                    message: `Installed ${result.installed.size} packages`,
                    details: this.installer.getInstallationTree()
                };
            }
            else {
                return {
                    success: false,
                    message: 'Installation failed',
                    details: result.errors.join('\n')
                };
            }
        }
        catch (error) {
            return { success: false, message: error.message };
        }
    }
    /**
     * Add new dependency
     */
    add(packageName, version = 'latest', dev = false) {
        try {
            if (!this.pkg) {
                this.pkg = package_1.Package.load();
            }
            this.pkg.addDependency(packageName, version, dev);
            this.pkg.save();
            const depType = dev ? 'devDependencies' : 'dependencies';
            return {
                success: true,
                message: `Added ${packageName}@${version} to ${depType}`
            };
        }
        catch (error) {
            return { success: false, message: error.message };
        }
    }
    /**
     * Remove dependency
     */
    remove(packageName) {
        try {
            if (!this.pkg) {
                this.pkg = package_1.Package.load();
            }
            // Try to remove from both regular and dev dependencies
            const hadRegular = packageName in (this.pkg.data.dependencies || {});
            const hadDev = packageName in (this.pkg.data.devDependencies || {});
            if (hadRegular) {
                this.pkg.removeDependency(packageName, false);
            }
            if (hadDev) {
                this.pkg.removeDependency(packageName, true);
            }
            if (!hadRegular && !hadDev) {
                return {
                    success: false,
                    message: `Package ${packageName} not found in dependencies`
                };
            }
            this.pkg.save();
            this.installer.uninstall(packageName);
            return { success: true, message: `Removed ${packageName}` };
        }
        catch (error) {
            return { success: false, message: error.message };
        }
    }
    /**
     * List installed packages
     */
    list() {
        try {
            const installed = this.installer.listInstalled();
            if (installed.length === 0) {
                return { success: true, message: 'No packages installed' };
            }
            const packages = installed.map(([name, version]) => `${name}@${version}`);
            return {
                success: true,
                message: `${installed.length} packages installed`,
                packages
            };
        }
        catch (error) {
            return { success: false, message: error.message };
        }
    }
    /**
     * Search packages in registry
     */
    search(keyword) {
        try {
            this.registry.load();
            const results = this.registry.search(keyword);
            if (results.length === 0) {
                return { success: true, results: [] };
            }
            const formatted = results.map(pkg => {
                const versions = pkg.versions.join(', ');
                return `${pkg.name} (${versions}) - ${pkg.description || 'No description'}`;
            });
            return { success: true, results: formatted };
        }
        catch (error) {
            return { success: false, results: [] };
        }
    }
    /**
     * View package information
     */
    view(packageName) {
        try {
            this.registry.load();
            const pkg = this.registry.getPackage(packageName);
            if (!pkg) {
                return { success: false, message: `Package ${packageName} not found` };
            }
            const info = {
                name: pkg.name,
                versions: pkg.versions,
                latest: pkg.latest,
                author: pkg.author,
                description: pkg.description,
                license: pkg.license,
                downloads: pkg.downloads || 0,
                created: new Date(pkg.created).toISOString(),
                updated: new Date(pkg.updated).toISOString()
            };
            return { success: true, info, message: '' };
        }
        catch (error) {
            return { success: false, message: error.message };
        }
    }
    /**
     * Publish package
     */
    publish(version) {
        try {
            if (!this.pkg) {
                this.pkg = package_1.Package.load();
            }
            const validation = this.pkg.validate();
            if (!validation.valid) {
                return { success: false, message: validation.errors.join('\n') };
            }
            const publishVersion = version || this.pkg.data.version;
            this.registry.load();
            const metadata = {
                author: this.pkg.data.author,
                description: this.pkg.data.description,
                license: this.pkg.data.license,
                homepage: this.pkg.data.homepage
            };
            if (this.pkg.data.keywords) {
                metadata.keywords = this.pkg.data.keywords;
            }
            this.registry.publishVersion(this.pkg.data.name, publishVersion, metadata);
            return {
                success: true,
                message: `Published ${this.pkg.data.name}@${publishVersion}`
            };
        }
        catch (error) {
            return { success: false, message: error.message };
        }
    }
    /**
     * Update package
     */
    update(packageName, version) {
        try {
            const success = this.installer.update(packageName, version);
            if (success) {
                // Update package.json if it's a dependency
                if (!this.pkg) {
                    this.pkg = package_1.Package.load();
                }
                const allDeps = this.pkg.getAllDependencies();
                if (packageName in allDeps) {
                    this.pkg.addDependency(packageName, version, packageName in (this.pkg.data.devDependencies || {}));
                    this.pkg.save();
                }
                return { success: true, message: `Updated ${packageName} to ${version}` };
            }
            else {
                return { success: false, message: `Failed to update ${packageName}` };
            }
        }
        catch (error) {
            return { success: false, message: error.message };
        }
    }
    /**
     * Show dependency tree
     */
    showTree() {
        try {
            if (!this.pkg) {
                this.pkg = package_1.Package.load();
            }
            const allDeps = this.pkg.getAllDependencies();
            const resolver = new resolver_1.DependencyResolver();
            const result = resolver.resolve(allDeps);
            if (!result.success) {
                return { success: false, message: result.errors.join('\n') };
            }
            const tree = resolver.getTree(result.resolved);
            return { success: true, message: tree };
        }
        catch (error) {
            return { success: false, message: error.message };
        }
    }
    /**
     * Verify lock file integrity
     */
    verify() {
        try {
            this.lockManager.load();
            const verification = this.lockManager.verify();
            const installVerification = this.installer.verifyIntegrity();
            const allValid = verification.valid && installVerification.valid;
            const allErrors = [...verification.errors, ...installVerification.errors];
            return {
                success: allValid,
                message: allValid ? 'All packages verified' : 'Verification failed',
                details: allErrors.join('\n') || undefined
            };
        }
        catch (error) {
            return { success: false, message: error.message };
        }
    }
    /**
     * Get package manager stats
     */
    stats() {
        try {
            this.registry.load();
            const registryStats = this.registry.getStats();
            const installed = this.installer.listInstalled();
            const lockSummary = this.lockManager.data ? this.lockManager.getSummary() : null;
            const stats = {
                registry: registryStats,
                installed: installed.length,
                locked: lockSummary
            };
            return { success: true, stats, message: '' };
        }
        catch (error) {
            return { success: false, message: error.message };
        }
    }
}
exports.PackageManagerCLI = PackageManagerCLI;
exports.default = PackageManagerCLI;
//# sourceMappingURL=cli.js.map