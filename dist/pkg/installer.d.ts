/**
 * Package Installation System for FreeLang Package Manager
 */
import { Dependency } from './package';
export interface InstallOptions {
    save?: boolean;
    saveDev?: boolean;
    nodeModulesDir?: string;
    lockFile?: boolean;
}
export interface InstallResult {
    success: boolean;
    installed: Map<string, string>;
    errors: string[];
    duration: number;
}
/**
 * PackageInstaller handles dependency installation
 */
export declare class PackageInstaller {
    private resolver;
    private lockManager;
    private nodeModulesDir;
    private installed;
    constructor(nodeModulesDir?: string);
    /**
     * Install dependencies
     */
    install(dependencies: Dependency, options?: InstallOptions): InstallResult;
    /**
     * Install a single package
     */
    private installPackage;
    /**
     * Uninstall a package
     */
    uninstall(name: string): boolean;
    /**
     * Update package
     */
    update(name: string, newVersion: string): boolean;
    /**
     * Get installed packages
     */
    getInstalledPackages(): Map<string, string>;
    /**
     * Check if package is installed
     */
    isInstalled(name: string): boolean;
    /**
     * List installed packages
     */
    listInstalled(): Array<[string, string]>;
    /**
     * Clean install
     */
    cleanInstall(dependencies: Dependency): InstallResult;
    /**
     * Ensure node_modules directory exists
     */
    private ensureNodeModulesDir;
    /**
     * Remove directory recursively
     */
    private removeDirectoryRecursive;
    /**
     * Get installation tree
     */
    getInstallationTree(): string;
    /**
     * Verify integrity of installed packages
     */
    verifyIntegrity(): {
        valid: boolean;
        errors: string[];
    };
}
export default PackageInstaller;
//# sourceMappingURL=installer.d.ts.map