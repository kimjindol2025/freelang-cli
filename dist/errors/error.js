"use strict";
/**
 * Enhanced Error System with source location info
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.CompileError = exports.RuntimeError = exports.TypeCheckError = exports.ParseError = exports.LexerError = exports.FreeLangError = void 0;
class FreeLangError extends Error {
    constructor(message, location, context) {
        super(message);
        this.suggestions = [];
        this.name = 'FreeLangError';
        this.location = location;
        this.context = context;
    }
    addSuggestion(suggestion) {
        this.suggestions.push(suggestion);
        return this;
    }
    format() {
        const { line, column, file } = this.location;
        const fileInfo = file ? `${file}:` : '';
        const header = `\n❌ ${this.name}: ${this.message}`;
        const location = `   at ${fileInfo}${line}:${column}`;
        let output = `${header}\n${location}`;
        if (this.context) {
            output += this.formatContext();
        }
        if (this.suggestions.length > 0) {
            output += '\n\n💡 Suggestions:';
            this.suggestions.forEach(s => {
                output += `\n   • ${s}`;
            });
        }
        return output;
    }
    formatContext() {
        if (!this.context)
            return '';
        const { source, line, startCol, endCol } = this.context;
        const lines = source.split('\n');
        const codeLine = lines[line - 1] || '';
        let output = `\n\n   ${line} | ${codeLine}`;
        output += `\n     | ${' '.repeat(startCol)}${'^'.repeat(Math.max(1, endCol - startCol))}`;
        // Show adjacent lines for context
        if (line > 1) {
            output = `\n   ${line - 1} | ${lines[line - 2]}\n` + output;
        }
        if (line < lines.length) {
            output += `\n   ${line + 1} | ${lines[line]}`;
        }
        return output;
    }
}
exports.FreeLangError = FreeLangError;
class LexerError extends FreeLangError {
    constructor(message, location, context) {
        super(message, location, context);
        this.name = 'LexerError';
    }
}
exports.LexerError = LexerError;
class ParseError extends FreeLangError {
    constructor(message, location, context) {
        super(message, location, context);
        this.name = 'ParseError';
    }
}
exports.ParseError = ParseError;
class TypeCheckError extends FreeLangError {
    constructor(message, location, context) {
        super(message, location, context);
        this.name = 'TypeCheckError';
    }
}
exports.TypeCheckError = TypeCheckError;
class RuntimeError extends FreeLangError {
    constructor(message, location, context) {
        super(message, location, context);
        this.name = 'RuntimeError';
    }
}
exports.RuntimeError = RuntimeError;
class CompileError extends FreeLangError {
    constructor(message) {
        super(message, { line: 0, column: 0 });
        this.errors = [];
        this.name = 'CompileError';
    }
    addError(error) {
        this.errors.push(error);
        return this;
    }
    format() {
        let output = `\n❌ Compilation failed with ${this.errors.length} error(s):\n`;
        this.errors.forEach((error, idx) => {
            output += error.format();
            if (idx < this.errors.length - 1)
                output += '\n';
        });
        return output;
    }
}
exports.CompileError = CompileError;
//# sourceMappingURL=error.js.map