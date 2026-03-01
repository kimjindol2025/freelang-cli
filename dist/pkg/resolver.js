"use strict";
/**
 * Dependency Resolution Engine for FreeLang Package Manager
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.DependencyResolver = void 0;
const package_1 = require("./package");
/**
 * Resolver handles dependency resolution with conflict detection
 */
class DependencyResolver {
    constructor(registry) {
        this.registry = registry || new Map();
        this.visited = new Set();
        this.stack = [];
    }
    /**
     * Register package versions in registry
     */
    registerPackage(name, version, dependencies = {}) {
        if (!this.registry.has(name)) {
            this.registry.set(name, {});
        }
        this.registry.get(name)[version] = dependencies;
    }
    /**
     * Get available versions for a package
     */
    getAvailableVersions(pkg) {
        return Object.keys(this.registry.get(pkg) || {});
    }
    /**
     * Resolve dependencies
     */
    resolve(rootDependencies) {
        this.visited.clear();
        this.stack = [];
        const resolved = new Map();
        const errors = [];
        try {
            this.resolveDependencies(rootDependencies, resolved);
        }
        catch (error) {
            errors.push(error.message);
        }
        return {
            success: errors.length === 0,
            resolved,
            errors
        };
    }
    /**
     * Recursively resolve dependencies
     */
    resolveDependencies(deps, resolved) {
        for (const [pkg, constraint] of Object.entries(deps)) {
            this.resolveSingleDependency(pkg, constraint, resolved);
        }
    }
    /**
     * Resolve a single dependency
     */
    resolveSingleDependency(pkg, constraint, resolved) {
        // Check for circular dependencies
        if (this.stack.includes(pkg)) {
            throw new Error(`Circular dependency detected: ${this.stack.join(' -> ')} -> ${pkg}`);
        }
        // Check if already resolved
        if (resolved.has(pkg)) {
            const existing = resolved.get(pkg);
            const available = this.getAvailableVersions(pkg);
            const compatible = (0, package_1.parseVersionConstraint)(constraint, available);
            if (!compatible.includes(existing.version)) {
                throw new Error(`Version conflict for ${pkg}: need ${constraint} but already resolved to ${existing.version}`);
            }
            return;
        }
        // Get available versions
        const available = this.getAvailableVersions(pkg);
        if (available.length === 0) {
            throw new Error(`Package not found: ${pkg}`);
        }
        // Find matching version
        const compatible = (0, package_1.parseVersionConstraint)(constraint, available);
        if (compatible.length === 0) {
            throw new Error(`No version of ${pkg} matches constraint: ${constraint}`);
        }
        const selectedVersion = compatible.sort(package_1.compareVersions).reverse()[0];
        // Resolve transitively
        this.stack.push(pkg);
        const pkgDeps = this.registry.get(pkg)[selectedVersion] || {};
        const resolvedDep = {
            name: pkg,
            version: selectedVersion,
            dependencies: pkgDeps
        };
        resolved.set(pkg, resolvedDep);
        try {
            this.resolveDependencies(pkgDeps, resolved);
        }
        finally {
            this.stack.pop();
        }
    }
    /**
     * Detect circular dependencies
     */
    detectCircularDependencies(deps) {
        const errors = [];
        const visited = new Set();
        const recursionStack = new Set();
        const visit = (pkg, path) => {
            if (recursionStack.has(pkg)) {
                errors.push(`Circular dependency: ${[...path, pkg].join(' -> ')}`);
                return;
            }
            if (visited.has(pkg))
                return;
            visited.add(pkg);
            recursionStack.add(pkg);
            const available = this.getAvailableVersions(pkg);
            if (available.length > 0) {
                const latestVersion = available.sort(package_1.compareVersions).reverse()[0];
                const pkgDeps = this.registry.get(pkg)[latestVersion] || {};
                for (const [depPkg] of Object.entries(pkgDeps)) {
                    visit(depPkg, [...path, pkg]);
                }
            }
            recursionStack.delete(pkg);
        };
        for (const [pkg] of Object.entries(deps)) {
            visit(pkg, []);
        }
        return errors;
    }
    /**
     * Get dependency tree
     */
    getTree(resolved, indent = '') {
        let result = '';
        for (const [pkg, resolved_dep] of Array.from(resolved.entries()).sort()) {
            result += `${indent}${pkg}@${resolved_dep.version}\n`;
            for (const [subPkg] of Object.entries(resolved_dep.dependencies)) {
                if (resolved.has(subPkg)) {
                    const subResolved = resolved.get(subPkg);
                    result += `${indent}  ${subPkg}@${subResolved.version}\n`;
                }
            }
        }
        return result;
    }
}
exports.DependencyResolver = DependencyResolver;
exports.default = DependencyResolver;
//# sourceMappingURL=resolver.js.map