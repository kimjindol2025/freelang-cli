"use strict";
/**
 * Type System for FreeLang
 *
 * Core principles:
 * 1. No Any - Sound type system
 * 2. No Implicit Coercion - Explicit conversions only
 * 3. Immutable by Default - Mutability must be explicit
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.primitiveType = primitiveType;
exports.arrayType = arrayType;
exports.functionType = functionType;
exports.structType = structType;
exports.enumType = enumType;
exports.optionType = optionType;
exports.resultType = resultType;
exports.genericType = genericType;
exports.neverType = neverType;
exports.unknownType = unknownType;
exports.tupleType = tupleType;
exports.typeEquals = typeEquals;
exports.isAssignable = isAssignable;
exports.typeToString = typeToString;
exports.isMutableType = isMutableType;
// =============================================================================
// Type Constructors
// =============================================================================
function primitiveType(name) {
    return { kind: 'PrimitiveType', name };
}
function arrayType(elementType) {
    return { kind: 'ArrayType', elementType };
}
function functionType(paramTypes, returnType) {
    return { kind: 'FunctionType', paramTypes, returnType };
}
function structType(name, fields) {
    return { kind: 'StructType', name, fields };
}
function enumType(name, variants) {
    return { kind: 'EnumType', name, variants };
}
function optionType(innerType) {
    return { kind: 'OptionType', innerType };
}
function resultType(okType, errType) {
    return { kind: 'ResultType', okType, errType };
}
function genericType(name) {
    return { kind: 'GenericType', name };
}
function neverType() {
    return { kind: 'NeverType' };
}
function unknownType() {
    return { kind: 'UnknownType' };
}
function tupleType(elementTypes) {
    return { kind: 'TupleType', elementTypes };
}
// =============================================================================
// Type Utilities
// =============================================================================
/**
 * Check if two types are equal
 */
function typeEquals(a, b) {
    if (a.kind !== b.kind)
        return false;
    switch (a.kind) {
        case 'PrimitiveType':
            return a.name === b.name;
        case 'ArrayType':
            return typeEquals(a.elementType, b.elementType);
        case 'FunctionType': {
            const aFunc = a;
            const bFunc = b;
            if (aFunc.paramTypes.length !== bFunc.paramTypes.length)
                return false;
            for (let i = 0; i < aFunc.paramTypes.length; i++) {
                if (!typeEquals(aFunc.paramTypes[i], bFunc.paramTypes[i]))
                    return false;
            }
            return typeEquals(aFunc.returnType, bFunc.returnType);
        }
        case 'StructType':
            return a.name === b.name;
        case 'EnumType':
            return a.name === b.name;
        case 'OptionType':
            return typeEquals(a.innerType, b.innerType);
        case 'ResultType': {
            const aRes = a;
            const bRes = b;
            return typeEquals(aRes.okType, bRes.okType) &&
                typeEquals(aRes.errType, bRes.errType);
        }
        case 'GenericType':
            return a.name === b.name;
        case 'NeverType':
            return true;
        case 'UnknownType':
            return true;
        case 'TupleType': {
            const aTuple = a;
            const bTuple = b;
            if (aTuple.elementTypes.length !== bTuple.elementTypes.length)
                return false;
            for (let i = 0; i < aTuple.elementTypes.length; i++) {
                if (!typeEquals(aTuple.elementTypes[i], bTuple.elementTypes[i]))
                    return false;
            }
            return true;
        }
        default:
            return false;
    }
}
/**
 * Check if type 'from' can be assigned to type 'to'
 *
 * Rules:
 * 1. Same types are always assignable
 * 2. Never is assignable to any type
 * 3. No implicit coercion (number → string requires .toString())
 */
function isAssignable(from, to) {
    // Same type
    if (typeEquals(from, to))
        return true;
    // Never is assignable to anything
    if (from.kind === 'NeverType')
        return true;
    // Null is assignable to Option types
    if (from.kind === 'NullType' && to.kind === 'OptionType')
        return true;
    // Null is assignable to any type (for flexibility with nullable values)
    if (from.kind === 'NullType')
        return true;
    // Empty array is assignable to any array type
    if (from.kind === 'EmptyArrayType' && to.kind === 'ArrayType')
        return true;
    // Any type is assignable to UnknownType (for generic type params)
    if (to.kind === 'UnknownType')
        return true;
    // UnknownType is assignable to any type (for generic return types)
    if (from.kind === 'UnknownType')
        return true;
    // Option<unknown> is assignable to Option<T>
    if (from.kind === 'OptionType' && to.kind === 'OptionType') {
        const fromOpt = from;
        const toOpt = to;
        return isAssignable(fromOpt.innerType, toOpt.innerType);
    }
    // Result types
    if (from.kind === 'ResultType' && to.kind === 'ResultType') {
        const fromRes = from;
        const toRes = to;
        return isAssignable(fromRes.okType, toRes.okType) &&
            isAssignable(fromRes.errType, toRes.errType);
    }
    // NO IMPLICIT COERCION
    // number cannot be assigned to string
    // string cannot be assigned to number
    // etc.
    return false;
}
/**
 * Get string representation of a type
 */
function typeToString(type) {
    switch (type.kind) {
        case 'PrimitiveType':
            return type.name;
        case 'ArrayType':
            return `${typeToString(type.elementType)}[]`;
        case 'FunctionType': {
            const func = type;
            const params = func.paramTypes.map(typeToString).join(', ');
            return `(${params}) -> ${typeToString(func.returnType)}`;
        }
        case 'StructType':
            return type.name;
        case 'EnumType':
            return type.name;
        case 'OptionType':
            return `Option<${typeToString(type.innerType)}>`;
        case 'ResultType': {
            const res = type;
            return `Result<${typeToString(res.okType)}, ${typeToString(res.errType)}>`;
        }
        case 'GenericType':
            return type.name;
        case 'NeverType':
            return 'never';
        case 'UnknownType':
            return 'unknown';
        case 'TupleType': {
            const tuple = type;
            const elems = tuple.elementTypes.map(typeToString).join(', ');
            return `(${elems})`;
        }
        case 'NullType':
            return 'null';
        case 'EmptyArrayType':
            return '[]';
        default:
            return 'unknown';
    }
}
/**
 * Check if a type is mutable
 * In FreeLang, only primitives in 'mut' variables are mutable
 */
function isMutableType(type) {
    // Only primitives can be mutable
    // Structs and arrays have field-level mutability
    return type.kind === 'PrimitiveType';
}
//# sourceMappingURL=types.js.map