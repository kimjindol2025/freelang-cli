/**
 * Package Registry Management for FreeLang Package Manager
 */
export interface PackageMetadata {
    name: string;
    versions: string[];
    latest: string;
    author?: string;
    description?: string;
    license?: string;
    homepage?: string;
    repository?: string;
    keywords?: string[];
    downloads?: number;
    created: number;
    updated: number;
}
export interface RegistryData {
    packages: {
        [key: string]: PackageMetadata;
    };
    lastUpdated: number;
}
/**
 * PackageRegistry manages package metadata and versions
 */
export declare class PackageRegistry {
    private data;
    private registryPath;
    constructor(registryPath?: string);
    /**
     * Load registry from file
     */
    load(): void;
    /**
     * Save registry to file
     */
    save(): void;
    /**
     * Register new package
     */
    registerPackage(name: string, version: string, metadata?: Partial<PackageMetadata>): void;
    /**
     * Publish new version
     */
    publishVersion(name: string, version: string, metadata?: Partial<PackageMetadata>): void;
    /**
     * Get package metadata
     */
    getPackage(name: string): PackageMetadata | undefined;
    /**
     * Get all versions of a package
     */
    getVersions(name: string): string[];
    /**
     * Get latest version
     */
    getLatestVersion(versions: string[]): string;
    /**
     * Search packages by keyword
     */
    search(keyword: string): PackageMetadata[];
    /**
     * Check if package exists
     */
    exists(name: string): boolean;
    /**
     * Get all packages
     */
    getAllPackages(): PackageMetadata[];
    /**
     * Get registry statistics
     */
    getStats(): {
        totalPackages: number;
        totalVersions: number;
        lastUpdated: number;
    };
    /**
     * Export registry data
     */
    export(): RegistryData;
    /**
     * Import registry data
     */
    import(data: RegistryData): void;
    /**
     * Add keywords to package
     */
    addKeywords(name: string, keywords: string[]): void;
    /**
     * Increment download count
     */
    recordDownload(name: string, count?: number): void;
}
export default PackageRegistry;
//# sourceMappingURL=registry.d.ts.map