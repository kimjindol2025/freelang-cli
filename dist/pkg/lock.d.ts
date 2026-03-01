/**
 * Lock File Management for FreeLang Package Manager
 * Ensures reproducible installs with locked versions
 */
export interface LockedDependency {
    version: string;
    resolved: string;
    dependencies?: {
        [key: string]: string;
    };
    hash?: string;
}
export interface LockFile {
    lockfileVersion: number;
    packages: {
        [key: string]: LockedDependency;
    };
    dependencies: {
        [key: string]: string;
    };
    timestamp?: number;
    hash?: string;
}
/**
 * LockFileManager handles package-lock.json operations
 */
export declare class LockFileManager {
    lockPath: string;
    data: LockFile;
    constructor(dir?: string);
    /**
     * Load existing lock file
     */
    load(): LockFile;
    /**
     * Save lock file
     */
    save(): void;
    /**
     * Add package to lock file
     */
    addPackage(name: string, version: string, resolved: string, dependencies?: {
        [key: string]: string;
    }): void;
    /**
     * Get package from lock
     */
    getPackage(name: string): LockedDependency | undefined;
    /**
     * Check if package exists in lock
     */
    hasPackage(name: string): boolean;
    /**
     * Verify lock file integrity
     */
    verify(): {
        valid: boolean;
        errors: string[];
    };
    /**
     * Calculate hash of lock file contents
     */
    private calculateHash;
    /**
     * Hash a package version
     */
    private hashPackage;
    /**
     * Clear lock file
     */
    clear(): void;
    /**
     * Get lock file summary
     */
    getSummary(): {
        total: number;
        direct: number;
        transitive: number;
    };
}
export default LockFileManager;
//# sourceMappingURL=lock.d.ts.map