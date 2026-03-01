"use strict";
/**
 * Runtime Value System for FreeLang Interpreter
 *
 * Represents values at runtime, distinct from compile-time types.
 * All FreeLang expressions evaluate to one of these Value types.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.numberValue = numberValue;
exports.stringValue = stringValue;
exports.boolValue = boolValue;
exports.charValue = charValue;
exports.voidValue = voidValue;
exports.arrayValue = arrayValue;
exports.functionValue = functionValue;
exports.structValue = structValue;
exports.rangeValue = rangeValue;
exports.someValue = someValue;
exports.noneValue = noneValue;
exports.okValue = okValue;
exports.errValue = errValue;
exports.enumValue = enumValue;
exports.tupleValue = tupleValue;
exports.builtinValue = builtinValue;
exports.valueToString = valueToString;
exports.isTruthy = isTruthy;
exports.valueEquals = valueEquals;
// Value constructors
function numberValue(value) {
    return { kind: 'NumberValue', value };
}
function stringValue(value) {
    return { kind: 'StringValue', value };
}
function boolValue(value) {
    return { kind: 'BoolValue', value };
}
function charValue(value) {
    return { kind: 'CharValue', value };
}
function voidValue() {
    return { kind: 'VoidValue' };
}
function arrayValue(elements) {
    return { kind: 'ArrayValue', elements };
}
function functionValue(name, parameters, body, closure) {
    return { kind: 'FunctionValue', name, parameters, body, closure };
}
function structValue(structName, fields) {
    return { kind: 'StructValue', structName, fields };
}
function rangeValue(start, end) {
    return { kind: 'RangeValue', start, end };
}
function someValue(value) {
    return { kind: 'OptionValue', isSome: true, value };
}
function noneValue() {
    return { kind: 'OptionValue', isSome: false };
}
function okValue(value) {
    return { kind: 'ResultValue', isOk: true, value };
}
function errValue(error) {
    return { kind: 'ResultValue', isOk: false, error };
}
function enumValue(enumName, variantName, value) {
    return { kind: 'EnumValue', enumName, variantName, value };
}
function tupleValue(elements) {
    return { kind: 'TupleValue', elements };
}
function builtinValue(name, implementation) {
    return { kind: 'BuiltinValue', name, implementation };
}
// Value utilities
function valueToString(value) {
    switch (value.kind) {
        case 'NumberValue':
            return value.value.toString();
        case 'StringValue':
            return value.value;
        case 'BoolValue':
            return value.value.toString();
        case 'CharValue':
            return value.value;
        case 'VoidValue':
            return 'void';
        case 'ArrayValue':
            return '[' + value.elements.map(valueToString).join(', ') + ']';
        case 'FunctionValue':
            return `<function ${value.name || 'anonymous'}>`;
        case 'StructValue':
            return `<${value.structName} instance>`;
        case 'RangeValue':
            return `${value.start}..${value.end}`;
        case 'OptionValue': {
            const opt = value;
            return opt.isSome ? `Some(${valueToString(opt.value)})` : 'None';
        }
        case 'ResultValue': {
            const res = value;
            return res.isOk ? `Ok(${valueToString(res.value)})` : `Err(${valueToString(res.error)})`;
        }
        case 'EnumValue': {
            const enumVal = value;
            if (enumVal.value) {
                return `${enumVal.enumName}::${enumVal.variantName}(${valueToString(enumVal.value)})`;
            }
            return `${enumVal.enumName}::${enumVal.variantName}`;
        }
        case 'BuiltinValue':
            return `<builtin ${value.name}>`;
        case 'TupleValue':
            return '(' + value.elements.map(valueToString).join(', ') + ')';
        default:
            return '<unknown value>';
    }
}
function isTruthy(value) {
    if (value.kind === 'BoolValue') {
        return value.value;
    }
    // FreeLang Rule: Only bool values can be used in conditions
    // This function is only for internal use
    throw new Error('Only boolean values can be used in conditions');
}
function valueEquals(a, b) {
    if (a.kind !== b.kind)
        return false;
    switch (a.kind) {
        case 'NumberValue':
            return a.value === b.value;
        case 'StringValue':
            return a.value === b.value;
        case 'BoolValue':
            return a.value === b.value;
        case 'CharValue':
            return a.value === b.value;
        case 'VoidValue':
            return true;
        case 'ArrayValue': {
            const aArray = a;
            const bArray = b;
            if (aArray.elements.length !== bArray.elements.length)
                return false;
            return aArray.elements.every((elem, i) => valueEquals(elem, bArray.elements[i]));
        }
        case 'EnumValue': {
            const aEnum = a;
            const bEnum = b;
            return aEnum.enumName === bEnum.enumName && aEnum.variantName === bEnum.variantName;
        }
        case 'TupleValue': {
            const aTuple = a;
            const bTuple = b;
            if (aTuple.elements.length !== bTuple.elements.length)
                return false;
            return aTuple.elements.every((elem, i) => valueEquals(elem, bTuple.elements[i]));
        }
        default:
            // Functions, structs, ranges are compared by reference
            return a === b;
    }
}
//# sourceMappingURL=values.js.map