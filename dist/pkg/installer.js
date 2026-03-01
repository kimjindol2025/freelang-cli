"use strict";
/**
 * Package Installation System for FreeLang Package Manager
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
exports.PackageInstaller = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const resolver_1 = require("./resolver");
const lock_1 = require("./lock");
/**
 * PackageInstaller handles dependency installation
 */
class PackageInstaller {
    constructor(nodeModulesDir = 'node_modules') {
        this.resolver = new resolver_1.DependencyResolver();
        this.lockManager = new lock_1.LockFileManager('.');
        this.nodeModulesDir = nodeModulesDir;
        this.installed = new Map();
    }
    /**
     * Install dependencies
     */
    install(dependencies, options = {}) {
        const startTime = Date.now();
        const errors = [];
        try {
            // Check for circular dependencies
            const circularErrors = this.resolver.detectCircularDependencies(dependencies);
            if (circularErrors.length > 0) {
                errors.push(...circularErrors);
                return {
                    success: false,
                    installed: new Map(),
                    errors,
                    duration: Date.now() - startTime
                };
            }
            // Resolve dependencies
            const resolution = this.resolver.resolve(dependencies);
            if (!resolution.success) {
                errors.push(...resolution.errors);
                return {
                    success: false,
                    installed: new Map(),
                    errors,
                    duration: Date.now() - startTime
                };
            }
            // Create node_modules directory
            this.ensureNodeModulesDir();
            // Install resolved packages
            for (const [pkg, resolved] of resolution.resolved) {
                try {
                    this.installPackage(pkg, resolved.version);
                    this.installed.set(pkg, resolved.version);
                    if (options.lockFile !== false) {
                        this.lockManager.addPackage(pkg, resolved.version, `${pkg}-${resolved.version}`, resolved.dependencies);
                    }
                }
                catch (error) {
                    errors.push(`Failed to install ${pkg}: ${error.message}`);
                }
            }
            // Save lock file
            if (options.lockFile !== false) {
                this.lockManager.save();
            }
            return {
                success: errors.length === 0,
                installed: this.installed,
                errors,
                duration: Date.now() - startTime
            };
        }
        catch (error) {
            errors.push(error.message);
            return {
                success: false,
                installed: this.installed,
                errors,
                duration: Date.now() - startTime
            };
        }
    }
    /**
     * Install a single package
     */
    installPackage(name, version) {
        const pkgDir = path.join(this.nodeModulesDir, name);
        if (!fs.existsSync(pkgDir)) {
            fs.mkdirSync(pkgDir, { recursive: true });
        }
        // Create package metadata file
        const metadata = {
            name,
            version,
            installed: new Date().toISOString()
        };
        fs.writeFileSync(path.join(pkgDir, 'package.json'), JSON.stringify(metadata, null, 2), 'utf-8');
    }
    /**
     * Uninstall a package
     */
    uninstall(name) {
        const pkgDir = path.join(this.nodeModulesDir, name);
        if (fs.existsSync(pkgDir)) {
            try {
                this.removeDirectoryRecursive(pkgDir);
                this.installed.delete(name);
                const pkg = this.lockManager.getPackage(name);
                if (pkg) {
                    // Remove from lock file
                    const key = `node_modules/${name}`;
                    delete this.lockManager.data.packages[key];
                    delete this.lockManager.data.dependencies[name];
                    this.lockManager.save();
                }
                return true;
            }
            catch (error) {
                console.error(`Failed to uninstall ${name}: ${error.message}`);
                return false;
            }
        }
        return false;
    }
    /**
     * Update package
     */
    update(name, newVersion) {
        if (this.uninstall(name)) {
            try {
                this.installPackage(name, newVersion);
                this.installed.set(name, newVersion);
                return true;
            }
            catch (error) {
                console.error(`Failed to update ${name}: ${error.message}`);
                return false;
            }
        }
        return false;
    }
    /**
     * Get installed packages
     */
    getInstalledPackages() {
        return new Map(this.installed);
    }
    /**
     * Check if package is installed
     */
    isInstalled(name) {
        return this.installed.has(name) || fs.existsSync(path.join(this.nodeModulesDir, name));
    }
    /**
     * List installed packages
     */
    listInstalled() {
        const installed = [];
        if (fs.existsSync(this.nodeModulesDir)) {
            const files = fs.readdirSync(this.nodeModulesDir);
            for (const file of files) {
                const pkgPath = path.join(this.nodeModulesDir, file);
                const packageJsonPath = path.join(pkgPath, 'package.json');
                if (fs.existsSync(packageJsonPath)) {
                    try {
                        const content = fs.readFileSync(packageJsonPath, 'utf-8');
                        const metadata = JSON.parse(content);
                        installed.push([metadata.name, metadata.version]);
                    }
                    catch (error) {
                        // Skip invalid packages
                    }
                }
            }
        }
        return installed;
    }
    /**
     * Clean install
     */
    cleanInstall(dependencies) {
        // Remove existing node_modules
        if (fs.existsSync(this.nodeModulesDir)) {
            this.removeDirectoryRecursive(this.nodeModulesDir);
        }
        this.installed.clear();
        this.lockManager.clear();
        // Reinstall
        return this.install(dependencies);
    }
    /**
     * Ensure node_modules directory exists
     */
    ensureNodeModulesDir() {
        if (!fs.existsSync(this.nodeModulesDir)) {
            fs.mkdirSync(this.nodeModulesDir, { recursive: true });
        }
    }
    /**
     * Remove directory recursively
     */
    removeDirectoryRecursive(dir) {
        if (fs.existsSync(dir)) {
            for (const file of fs.readdirSync(dir)) {
                const filePath = path.join(dir, file);
                const stat = fs.statSync(filePath);
                if (stat.isDirectory()) {
                    this.removeDirectoryRecursive(filePath);
                }
                else {
                    fs.unlinkSync(filePath);
                }
            }
            fs.rmdirSync(dir);
        }
    }
    /**
     * Get installation tree
     */
    getInstallationTree() {
        const installed = this.listInstalled();
        let tree = 'Installed packages:\n';
        for (const [name, version] of installed.sort()) {
            tree += `  ${name}@${version}\n`;
        }
        return tree;
    }
    /**
     * Verify integrity of installed packages
     */
    verifyIntegrity() {
        const errors = [];
        const installed = this.listInstalled();
        for (const [name, version] of installed) {
            const pkgDir = path.join(this.nodeModulesDir, name);
            if (!fs.existsSync(pkgDir)) {
                errors.push(`Package ${name}@${version} directory not found`);
            }
            const packageJsonPath = path.join(pkgDir, 'package.json');
            if (!fs.existsSync(packageJsonPath)) {
                errors.push(`Package ${name}@${version} metadata missing`);
            }
        }
        return {
            valid: errors.length === 0,
            errors
        };
    }
}
exports.PackageInstaller = PackageInstaller;
exports.default = PackageInstaller;
//# sourceMappingURL=installer.js.map