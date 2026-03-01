/**
 * Type System for FreeLang
 *
 * Core principles:
 * 1. No Any - Sound type system
 * 2. No Implicit Coercion - Explicit conversions only
 * 3. Immutable by Default - Mutability must be explicit
 */
/**
 * Base interface for all types
 */
export interface Type {
    kind: string;
}
export type ConcreteType = PrimitiveType | ArrayType | FunctionType | StructType | EnumType | OptionType | ResultType | GenericType | TupleType | NeverType | UnknownType;
/**
 * Primitive types: number, string, bool, void, char
 */
export interface PrimitiveType extends Type {
    kind: 'PrimitiveType';
    name: 'number' | 'string' | 'bool' | 'void' | 'char';
}
/**
 * Array type: T[]
 */
export interface ArrayType extends Type {
    kind: 'ArrayType';
    elementType: Type;
}
/**
 * Function type: (T1, T2, ...) -> R
 */
export interface FunctionType extends Type {
    kind: 'FunctionType';
    paramTypes: Type[];
    returnType: Type;
}
/**
 * Struct type
 */
export interface StructType extends Type {
    kind: 'StructType';
    name: string;
    fields: Map<string, FieldType>;
}
export interface FieldType {
    type: Type;
    mutable: boolean;
}
/**
 * Enum type
 */
export interface EnumType extends Type {
    kind: 'EnumType';
    name: string;
    variants: Map<string, Type | undefined>;
}
/**
 * Option type: Option<T>
 */
export interface OptionType extends Type {
    kind: 'OptionType';
    innerType: Type;
}
/**
 * Result type: Result<T, E>
 */
export interface ResultType extends Type {
    kind: 'ResultType';
    okType: Type;
    errType: Type;
}
/**
 * Generic type variable: T, U, etc.
 */
export interface GenericType extends Type {
    kind: 'GenericType';
    name: string;
}
/**
 * Tuple type: (T1, T2, ...)
 */
export interface TupleType extends Type {
    kind: 'TupleType';
    elementTypes: Type[];
}
/**
 * Never type (for unreachable code)
 */
export interface NeverType extends Type {
    kind: 'NeverType';
}
/**
 * Unknown type (for type inference failures)
 * Note: This is different from 'any' - it's a temporary state during inference
 */
export interface UnknownType extends Type {
    kind: 'UnknownType';
}
export declare function primitiveType(name: 'number' | 'string' | 'bool' | 'void' | 'char'): PrimitiveType;
export declare function arrayType(elementType: Type): ArrayType;
export declare function functionType(paramTypes: Type[], returnType: Type): FunctionType;
export declare function structType(name: string, fields: Map<string, FieldType>): StructType;
export declare function enumType(name: string, variants: Map<string, Type | undefined>): EnumType;
export declare function optionType(innerType: Type): OptionType;
export declare function resultType(okType: Type, errType: Type): ResultType;
export declare function genericType(name: string): GenericType;
export declare function neverType(): NeverType;
export declare function unknownType(): UnknownType;
export declare function tupleType(elementTypes: Type[]): TupleType;
/**
 * Check if two types are equal
 */
export declare function typeEquals(a: Type, b: Type): boolean;
/**
 * Check if type 'from' can be assigned to type 'to'
 *
 * Rules:
 * 1. Same types are always assignable
 * 2. Never is assignable to any type
 * 3. No implicit coercion (number → string requires .toString())
 */
export declare function isAssignable(from: Type, to: Type): boolean;
/**
 * Get string representation of a type
 */
export declare function typeToString(type: Type): string;
/**
 * Check if a type is mutable
 * In FreeLang, only primitives in 'mut' variables are mutable
 */
export declare function isMutableType(type: Type): boolean;
//# sourceMappingURL=types.d.ts.map