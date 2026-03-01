/**
 * Dependency Resolution Engine for FreeLang Package Manager
 */
import { Dependency } from './package';
export interface ResolvedDependency {
    name: string;
    version: string;
    dependencies: Dependency;
}
export interface ResolutionResult {
    success: boolean;
    resolved: Map<string, ResolvedDependency>;
    errors: string[];
}
/**
 * Resolver handles dependency resolution with conflict detection
 */
export declare class DependencyResolver {
    private registry;
    private visited;
    private stack;
    constructor(registry?: Map<string, {
        [version: string]: Dependency;
    }>);
    /**
     * Register package versions in registry
     */
    registerPackage(name: string, version: string, dependencies?: Dependency): void;
    /**
     * Get available versions for a package
     */
    getAvailableVersions(pkg: string): string[];
    /**
     * Resolve dependencies
     */
    resolve(rootDependencies: Dependency): ResolutionResult;
    /**
     * Recursively resolve dependencies
     */
    private resolveDependencies;
    /**
     * Resolve a single dependency
     */
    private resolveSingleDependency;
    /**
     * Detect circular dependencies
     */
    detectCircularDependencies(deps: Dependency): string[];
    /**
     * Get dependency tree
     */
    getTree(resolved: Map<string, ResolvedDependency>, indent?: string): string;
}
export default DependencyResolver;
//# sourceMappingURL=resolver.d.ts.map