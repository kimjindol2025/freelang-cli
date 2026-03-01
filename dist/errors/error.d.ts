/**
 * Enhanced Error System with source location info
 */
export interface SourceLocation {
    line: number;
    column: number;
    file?: string;
}
export interface ErrorContext {
    source: string;
    line: number;
    startCol: number;
    endCol: number;
}
export declare class FreeLangError extends Error {
    location: SourceLocation;
    context?: ErrorContext;
    suggestions: string[];
    constructor(message: string, location: SourceLocation, context?: ErrorContext);
    addSuggestion(suggestion: string): this;
    format(): string;
    private formatContext;
}
export declare class LexerError extends FreeLangError {
    constructor(message: string, location: SourceLocation, context?: ErrorContext);
}
export declare class ParseError extends FreeLangError {
    constructor(message: string, location: SourceLocation, context?: ErrorContext);
}
export declare class TypeCheckError extends FreeLangError {
    constructor(message: string, location: SourceLocation, context?: ErrorContext);
}
export declare class RuntimeError extends FreeLangError {
    constructor(message: string, location: SourceLocation, context?: ErrorContext);
}
export declare class CompileError extends FreeLangError {
    errors: FreeLangError[];
    constructor(message: string);
    addError(error: FreeLangError): this;
    format(): string;
}
//# sourceMappingURL=error.d.ts.map