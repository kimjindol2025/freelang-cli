"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GlobalTypeRegistry = exports.TypeEnvironment = void 0;
/**
 * Type Environment
 *
 * Manages variable bindings and scopes
 * Implements lexical scoping with shadowing
 */
class TypeEnvironment {
    constructor() {
        // Start with global scope
        this.scopes = [new Map()];
    }
    /**
     * Enter a new scope
     */
    enterScope() {
        this.scopes.push(new Map());
    }
    /**
     * Exit current scope
     */
    exitScope() {
        if (this.scopes.length <= 1) {
            throw new Error('Cannot exit global scope');
        }
        this.scopes.pop();
    }
    /**
     * Define a variable in the current scope
     *
     * Rule: Immutable by default (mutable = false)
     */
    define(name, type, mutable = false) {
        const currentScope = this.scopes[this.scopes.length - 1];
        // Check for redefinition in current scope
        if (currentScope.has(name)) {
            throw new Error(`Variable '${name}' is already defined in this scope`);
        }
        currentScope.set(name, {
            type,
            mutable,
            initialized: true
        });
    }
    /**
     * Look up a variable (searches all scopes from innermost to outermost)
     */
    lookup(name) {
        // Search from innermost to outermost scope
        for (let i = this.scopes.length - 1; i >= 0; i--) {
            const scope = this.scopes[i];
            if (scope.has(name)) {
                return scope.get(name);
            }
        }
        return undefined;
    }
    /**
     * Check if variable is defined
     */
    isDefined(name) {
        return this.lookup(name) !== undefined;
    }
    /**
     * Check if variable is mutable
     */
    isMutable(name) {
        const info = this.lookup(name);
        if (!info) {
            throw new Error(`Variable '${name}' is not defined`);
        }
        return info.mutable;
    }
    /**
     * Get variable type
     */
    getType(name) {
        const info = this.lookup(name);
        if (!info) {
            throw new Error(`Variable '${name}' is not defined`);
        }
        return info.type;
    }
    /**
     * Update variable type (for type inference)
     */
    updateType(name, type) {
        for (let i = this.scopes.length - 1; i >= 0; i--) {
            const scope = this.scopes[i];
            if (scope.has(name)) {
                const info = scope.get(name);
                scope.set(name, { ...info, type });
                return;
            }
        }
        throw new Error(`Variable '${name}' is not defined`);
    }
    /**
     * Clone the environment (for branching)
     */
    clone() {
        const env = new TypeEnvironment();
        env.scopes = this.scopes.map(scope => new Map(scope));
        return env;
    }
    /**
     * Get current scope depth
     */
    getDepth() {
        return this.scopes.length;
    }
}
exports.TypeEnvironment = TypeEnvironment;
/**
 * Global type definitions (structs, enums, type aliases)
 */
class GlobalTypeRegistry {
    constructor() {
        this.structs = new Map();
        this.enums = new Map();
        this.typeAliases = new Map();
    }
    /**
     * Define a struct type
     */
    defineStruct(name, type) {
        if (this.structs.has(name)) {
            throw new Error(`Struct '${name}' is already defined`);
        }
        this.structs.set(name, type);
    }
    /**
     * Update an existing struct type (for 2-phase registration)
     */
    updateStruct(name, type) {
        this.structs.set(name, type);
    }
    /**
     * Define an enum type
     */
    defineEnum(name, type) {
        if (this.enums.has(name)) {
            throw new Error(`Enum '${name}' is already defined`);
        }
        this.enums.set(name, type);
    }
    /**
     * Update an existing enum type (for 2-phase registration)
     */
    updateEnum(name, type) {
        this.enums.set(name, type);
    }
    /**
     * Define a type alias
     */
    defineTypeAlias(name, type) {
        if (this.typeAliases.has(name)) {
            throw new Error(`Type alias '${name}' is already defined`);
        }
        this.typeAliases.set(name, type);
    }
    /**
     * Look up a struct type
     */
    lookupStruct(name) {
        return this.structs.get(name);
    }
    /**
     * Look up an enum type
     */
    lookupEnum(name) {
        return this.enums.get(name);
    }
    /**
     * Look up a type alias
     */
    lookupTypeAlias(name) {
        return this.typeAliases.get(name);
    }
    /**
     * Look up any type definition
     */
    lookup(name) {
        return this.lookupStruct(name) ||
            this.lookupEnum(name) ||
            this.lookupTypeAlias(name);
    }
    /**
     * Check if a type is defined
     */
    isDefined(name) {
        return this.lookup(name) !== undefined;
    }
    /**
     * Get all struct types
     */
    getAllStructs() {
        return this.structs;
    }
}
exports.GlobalTypeRegistry = GlobalTypeRegistry;
//# sourceMappingURL=environment.js.map