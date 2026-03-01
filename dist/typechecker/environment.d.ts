import { Type } from './types';
/**
 * Variable information in the type environment
 */
export interface VarInfo {
    type: Type;
    mutable: boolean;
    initialized: boolean;
}
/**
 * Type Environment
 *
 * Manages variable bindings and scopes
 * Implements lexical scoping with shadowing
 */
export declare class TypeEnvironment {
    private scopes;
    constructor();
    /**
     * Enter a new scope
     */
    enterScope(): void;
    /**
     * Exit current scope
     */
    exitScope(): void;
    /**
     * Define a variable in the current scope
     *
     * Rule: Immutable by default (mutable = false)
     */
    define(name: string, type: Type, mutable?: boolean): void;
    /**
     * Look up a variable (searches all scopes from innermost to outermost)
     */
    lookup(name: string): VarInfo | undefined;
    /**
     * Check if variable is defined
     */
    isDefined(name: string): boolean;
    /**
     * Check if variable is mutable
     */
    isMutable(name: string): boolean;
    /**
     * Get variable type
     */
    getType(name: string): Type;
    /**
     * Update variable type (for type inference)
     */
    updateType(name: string, type: Type): void;
    /**
     * Clone the environment (for branching)
     */
    clone(): TypeEnvironment;
    /**
     * Get current scope depth
     */
    getDepth(): number;
}
/**
 * Global type definitions (structs, enums, type aliases)
 */
export declare class GlobalTypeRegistry {
    private structs;
    private enums;
    private typeAliases;
    constructor();
    /**
     * Define a struct type
     */
    defineStruct(name: string, type: Type): void;
    /**
     * Update an existing struct type (for 2-phase registration)
     */
    updateStruct(name: string, type: Type): void;
    /**
     * Define an enum type
     */
    defineEnum(name: string, type: Type): void;
    /**
     * Update an existing enum type (for 2-phase registration)
     */
    updateEnum(name: string, type: Type): void;
    /**
     * Define a type alias
     */
    defineTypeAlias(name: string, type: Type): void;
    /**
     * Look up a struct type
     */
    lookupStruct(name: string): Type | undefined;
    /**
     * Look up an enum type
     */
    lookupEnum(name: string): Type | undefined;
    /**
     * Look up a type alias
     */
    lookupTypeAlias(name: string): Type | undefined;
    /**
     * Look up any type definition
     */
    lookup(name: string): Type | undefined;
    /**
     * Check if a type is defined
     */
    isDefined(name: string): boolean;
    /**
     * Get all struct types
     */
    getAllStructs(): Map<string, Type>;
}
//# sourceMappingURL=environment.d.ts.map