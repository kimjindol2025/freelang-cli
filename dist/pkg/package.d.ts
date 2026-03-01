/**
 * Package Management System for FreeLang
 * Handles package configuration and metadata
 */
export interface Dependency {
    [key: string]: string;
}
export interface PackageJson {
    name: string;
    version: string;
    description?: string;
    author?: string;
    license?: string;
    main?: string;
    files?: string[];
    dependencies?: Dependency;
    devDependencies?: Dependency;
    scripts?: {
        [key: string]: string;
    };
    keywords?: string[];
    repository?: {
        type?: string;
        url?: string;
    };
    bugs?: {
        url?: string;
    };
    homepage?: string;
    freelang?: {
        target?: string;
        optimization?: 'none' | 'speed' | 'size';
    };
}
/**
 * Package class handles package configuration
 */
export declare class Package {
    data: PackageJson;
    dir: string;
    constructor(data: PackageJson, dir?: string);
    /**
     * Load package from package.json file
     */
    static load(dir?: string): Package;
    /**
     * Create a new package with default values
     */
    static create(name: string, version?: string, dir?: string): Package;
    /**
     * Save package to package.json
     */
    save(dir?: string): void;
    /**
     * Get all dependencies (including dev)
     */
    getAllDependencies(): Dependency;
    /**
     * Add dependency
     */
    addDependency(pkg: string, version: string, dev?: boolean): void;
    /**
     * Remove dependency
     */
    removeDependency(pkg: string, dev?: boolean): void;
    /**
     * Add script
     */
    addScript(name: string, command: string): void;
    /**
     * Validate package data
     */
    validate(): {
        valid: boolean;
        errors: string[];
    };
    /**
     * Get package identifier
     */
    getIdentifier(): string;
}
/**
 * Check if version string is valid semantic version
 */
export declare function isValidVersion(version: string): boolean;
/**
 * Check if version constraint is valid
 */
export declare function isValidVersionConstraint(constraint: string): boolean;
/**
 * Parse version constraint to return matching versions
 */
export declare function parseVersionConstraint(constraint: string, availableVersions: string[]): string[];
/**
 * Compare two versions: returns -1, 0, or 1
 */
export declare function compareVersions(a: string, b: string): number;
export default Package;
//# sourceMappingURL=package.d.ts.map