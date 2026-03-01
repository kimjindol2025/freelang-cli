/**
 * CLI Commands for FreeLang Package Manager
 */
export declare class PackageManagerCLI {
    private pkg;
    private registry;
    private installer;
    private lockManager;
    constructor(registryPath?: string);
    /**
     * Initialize new package
     */
    init(name: string, version?: string): {
        success: boolean;
        message: string;
    };
    /**
     * Install dependencies
     */
    install(): {
        success: boolean;
        message: string;
        details?: string;
    };
    /**
     * Add new dependency
     */
    add(packageName: string, version?: string, dev?: boolean): {
        success: boolean;
        message: string;
    };
    /**
     * Remove dependency
     */
    remove(packageName: string): {
        success: boolean;
        message: string;
    };
    /**
     * List installed packages
     */
    list(): {
        success: boolean;
        message: string;
        packages?: string[];
    };
    /**
     * Search packages in registry
     */
    search(keyword: string): {
        success: boolean;
        results: string[];
    };
    /**
     * View package information
     */
    view(packageName: string): {
        success: boolean;
        info?: object;
        message: string;
    };
    /**
     * Publish package
     */
    publish(version?: string): {
        success: boolean;
        message: string;
    };
    /**
     * Update package
     */
    update(packageName: string, version: string): {
        success: boolean;
        message: string;
    };
    /**
     * Show dependency tree
     */
    showTree(): {
        success: boolean;
        message: string;
    };
    /**
     * Verify lock file integrity
     */
    verify(): {
        success: boolean;
        message: string;
        details?: string;
    };
    /**
     * Get package manager stats
     */
    stats(): {
        success: boolean;
        stats?: object;
        message: string;
    };
}
export default PackageManagerCLI;
//# sourceMappingURL=cli.d.ts.map