/**
 * Runtime Value System for FreeLang Interpreter
 *
 * Represents values at runtime, distinct from compile-time types.
 * All FreeLang expressions evaluate to one of these Value types.
 */
export interface Value {
    kind: string;
}
export interface NumberValue extends Value {
    kind: 'NumberValue';
    value: number;
}
export interface StringValue extends Value {
    kind: 'StringValue';
    value: string;
}
export interface BoolValue extends Value {
    kind: 'BoolValue';
    value: boolean;
}
export interface CharValue extends Value {
    kind: 'CharValue';
    value: string;
}
export interface VoidValue extends Value {
    kind: 'VoidValue';
}
export interface ArrayValue extends Value {
    kind: 'ArrayValue';
    elements: Value[];
}
export interface FunctionValue extends Value {
    kind: 'FunctionValue';
    name: string | null;
    parameters: string[];
    body: any;
    closure: Map<string, Value>;
}
export interface StructValue extends Value {
    kind: 'StructValue';
    structName: string;
    fields: Map<string, Value>;
}
export interface RangeValue extends Value {
    kind: 'RangeValue';
    start: number;
    end: number;
}
export interface OptionValue extends Value {
    kind: 'OptionValue';
    isSome: boolean;
    value?: Value;
}
export interface ResultValue extends Value {
    kind: 'ResultValue';
    isOk: boolean;
    value?: Value;
    error?: Value;
}
export interface EnumValue extends Value {
    kind: 'EnumValue';
    enumName: string;
    variantName: string;
    value?: Value;
}
export interface BuiltinValue extends Value {
    kind: 'BuiltinValue';
    name: string;
    implementation: (...args: Value[]) => Value;
}
export interface TupleValue extends Value {
    kind: 'TupleValue';
    elements: Value[];
}
export type RuntimeValue = NumberValue | StringValue | BoolValue | CharValue | VoidValue | ArrayValue | FunctionValue | StructValue | RangeValue | OptionValue | ResultValue | EnumValue | TupleValue | BuiltinValue;
export declare function numberValue(value: number): NumberValue;
export declare function stringValue(value: string): StringValue;
export declare function boolValue(value: boolean): BoolValue;
export declare function charValue(value: string): CharValue;
export declare function voidValue(): VoidValue;
export declare function arrayValue(elements: Value[]): ArrayValue;
export declare function functionValue(name: string | null, parameters: string[], body: any, closure: Map<string, Value>): FunctionValue;
export declare function structValue(structName: string, fields: Map<string, Value>): StructValue;
export declare function rangeValue(start: number, end: number): RangeValue;
export declare function someValue(value: Value): OptionValue;
export declare function noneValue(): OptionValue;
export declare function okValue(value: Value): ResultValue;
export declare function errValue(error: Value): ResultValue;
export declare function enumValue(enumName: string, variantName: string, value?: Value): EnumValue;
export declare function tupleValue(elements: Value[]): TupleValue;
export declare function builtinValue(name: string, implementation: (...args: Value[]) => Value): BuiltinValue;
export declare function valueToString(value: Value): string;
export declare function isTruthy(value: Value): boolean;
export declare function valueEquals(a: Value, b: Value): boolean;
//# sourceMappingURL=values.d.ts.map