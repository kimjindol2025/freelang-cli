"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Lexer = void 0;
const token_1 = require("./token");
/**
 * Lexer - Tokenizes FreeLang source code
 */
class Lexer {
    constructor(input) {
        this.position = 0;
        this.line = 1;
        this.column = 0;
        this.current = '';
        this.input = input;
        this.readChar();
    }
    /**
     * Read next character
     */
    readChar() {
        if (this.position >= this.input.length) {
            this.current = '\0';
        }
        else {
            this.current = this.input[this.position];
        }
        this.position++;
        this.column++;
    }
    /**
     * Peek at next character without consuming
     */
    peekChar() {
        if (this.position >= this.input.length) {
            return '\0';
        }
        return this.input[this.position];
    }
    /**
     * Skip whitespace
     */
    skipWhitespace() {
        while (this.current === ' ' || this.current === '\t' || this.current === '\r') {
            this.readChar();
        }
    }
    /**
     * Skip single-line comment
     */
    skipComment() {
        // Skip //
        this.readChar();
        this.readChar();
        // Read until newline
        while (this.current !== '\n' && this.current !== '\0') {
            this.readChar();
        }
    }
    /**
     * Skip multi-line comment
     */
    skipMultiLineComment() {
        // Skip /*
        this.readChar();
        this.readChar();
        while (true) {
            if (this.current === '\0') {
                break;
            }
            if (this.current === '\n') {
                this.line++;
                this.column = 0;
            }
            if (this.current === '*' && this.peekChar() === '/') {
                this.readChar(); // *
                this.readChar(); // /
                break;
            }
            this.readChar();
        }
    }
    /**
     * Read identifier or keyword
     */
    readIdentifier() {
        const start = this.position - 1;
        while (this.isIdentifierChar(this.current)) {
            this.readChar();
        }
        return this.input.substring(start, this.position - 1);
    }
    /**
     * Read number
     */
    readNumber() {
        const start = this.position - 1;
        // Integer part
        while (this.isDigit(this.current)) {
            this.readChar();
        }
        // Decimal part
        if (this.current === '.' && this.isDigit(this.peekChar())) {
            this.readChar(); // .
            while (this.isDigit(this.current)) {
                this.readChar();
            }
        }
        // Exponent
        if (this.current === 'e' || this.current === 'E') {
            this.readChar();
            const sign = this.current;
            if (sign === '+' || sign === '-') {
                this.readChar();
            }
            while (this.isDigit(this.current)) {
                this.readChar();
            }
        }
        return this.input.substring(start, this.position - 1);
    }
    /**
     * Read string literal
     */
    readString() {
        const quote = this.current;
        this.readChar(); // skip opening quote
        let result = '';
        while (this.current !== quote && this.current !== '\0') {
            if (this.current === '\\') {
                this.readChar();
                // Handle escape sequences
                const escapeChar = this.current;
                switch (escapeChar) {
                    case 'n':
                        result += '\n';
                        break;
                    case 't':
                        result += '\t';
                        break;
                    case 'r':
                        result += '\r';
                        break;
                    case '\\':
                        result += '\\';
                        break;
                    case quote:
                        result += quote;
                        break;
                    case '0':
                        result += '\0';
                        break;
                    default: result += escapeChar;
                }
            }
            else {
                result += this.current;
            }
            this.readChar();
        }
        if (this.current === quote) {
            this.readChar(); // skip closing quote
        }
        return result;
    }
    /**
     * Read char literal (single character in single quotes)
     */
    readChar_Literal() {
        this.readChar(); // skip opening quote
        let result = '';
        if (this.current === '\\') {
            this.readChar();
            // Handle escape sequences
            const escapeChar = this.current;
            switch (escapeChar) {
                case 'n':
                    result = '\n';
                    break;
                case 't':
                    result = '\t';
                    break;
                case 'r':
                    result = '\r';
                    break;
                case '\\':
                    result = '\\';
                    break;
                case "'":
                    result = "'";
                    break;
                case '0':
                    result = '\0';
                    break;
                default: result = escapeChar;
            }
            this.readChar();
        }
        else {
            result = this.current;
            this.readChar();
        }
        if (this.current === "'") {
            this.readChar(); // skip closing quote
        }
        return result;
    }
    /**
     * Check if character is letter or underscore
     */
    isLetter(ch) {
        return (ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || ch === '_';
    }
    /**
     * Check if character is digit
     */
    isDigit(ch) {
        return ch >= '0' && ch <= '9';
    }
    /**
     * Check if character can be part of identifier
     */
    isIdentifierChar(ch) {
        return this.isLetter(ch) || this.isDigit(ch);
    }
    /**
     * Create token
     */
    makeToken(type, value) {
        return {
            type,
            value,
            line: this.line,
            column: this.column - value.length
        };
    }
    /**
     * Get next token
     */
    nextToken() {
        this.skipWhitespace();
        // Handle newline
        if (this.current === '\n') {
            const token = this.makeToken(token_1.TokenType.NEWLINE, '\\n');
            this.readChar();
            this.line++;
            this.column = 1;
            return token;
        }
        // Handle comments
        if (this.current === '/' && this.peekChar() === '/') {
            this.skipComment();
            return this.nextToken();
        }
        if (this.current === '/' && this.peekChar() === '*') {
            this.skipMultiLineComment();
            return this.nextToken();
        }
        // EOF
        if (this.current === '\0') {
            return this.makeToken(token_1.TokenType.EOF, '');
        }
        // String (double quotes)
        if (this.current === '"') {
            const value = this.readString();
            return this.makeToken(token_1.TokenType.STRING, value);
        }
        // Char literal (single quotes)
        if (this.current === "'") {
            const value = this.readChar_Literal();
            return this.makeToken(token_1.TokenType.CHAR, value);
        }
        // Number
        if (this.isDigit(this.current)) {
            const value = this.readNumber();
            return this.makeToken(token_1.TokenType.NUMBER, value);
        }
        // Identifier or Keyword
        if (this.isLetter(this.current)) {
            const value = this.readIdentifier();
            const type = (0, token_1.getKeyword)(value);
            return this.makeToken(type, value);
        }
        // Two-character operators
        const twoChar = this.current + this.peekChar();
        switch (twoChar) {
            case '==':
                this.readChar();
                this.readChar();
                return this.makeToken(token_1.TokenType.EQ, '==');
            case '!=':
                this.readChar();
                this.readChar();
                return this.makeToken(token_1.TokenType.NE, '!=');
            case '<=':
                this.readChar();
                this.readChar();
                return this.makeToken(token_1.TokenType.LE, '<=');
            case '>=':
                this.readChar();
                this.readChar();
                return this.makeToken(token_1.TokenType.GE, '>=');
            case '&&':
                this.readChar();
                this.readChar();
                return this.makeToken(token_1.TokenType.AND, '&&');
            case '||':
                this.readChar();
                this.readChar();
                return this.makeToken(token_1.TokenType.OR, '||');
            case '<<':
                this.readChar();
                this.readChar();
                return this.makeToken(token_1.TokenType.SHL, '<<');
            case '>>':
                this.readChar();
                this.readChar();
                return this.makeToken(token_1.TokenType.SHR, '>>');
            case '+=':
                this.readChar();
                this.readChar();
                return this.makeToken(token_1.TokenType.PLUS_ASSIGN, '+=');
            case '-=':
                this.readChar();
                this.readChar();
                return this.makeToken(token_1.TokenType.MINUS_ASSIGN, '-=');
            case '*=':
                this.readChar();
                this.readChar();
                return this.makeToken(token_1.TokenType.STAR_ASSIGN, '*=');
            case '/=':
                this.readChar();
                this.readChar();
                return this.makeToken(token_1.TokenType.SLASH_ASSIGN, '/=');
            case '%=':
                this.readChar();
                this.readChar();
                return this.makeToken(token_1.TokenType.PERCENT_ASSIGN, '%=');
            case '->':
                this.readChar();
                this.readChar();
                return this.makeToken(token_1.TokenType.ARROW, '->');
            case '=>':
                this.readChar();
                this.readChar();
                return this.makeToken(token_1.TokenType.FAT_ARROW, '=>');
            case '::':
                this.readChar();
                this.readChar();
                return this.makeToken(token_1.TokenType.COLON_COLON, '::');
            case '**':
                this.readChar();
                this.readChar();
                return this.makeToken(token_1.TokenType.POWER, '**');
            case '..':
                this.readChar();
                this.readChar();
                if (this.current === '=') {
                    this.readChar();
                    return this.makeToken(token_1.TokenType.RANGE_INC, '..=');
                }
                return this.makeToken(token_1.TokenType.RANGE, '..');
            case '|>':
                this.readChar();
                this.readChar();
                return this.makeToken(token_1.TokenType.PIPE_GT, '|>');
        }
        // Single-character tokens
        const ch = this.current;
        this.readChar();
        switch (ch) {
            case '+': return this.makeToken(token_1.TokenType.PLUS, '+');
            case '-': return this.makeToken(token_1.TokenType.MINUS, '-');
            case '*': return this.makeToken(token_1.TokenType.STAR, '*');
            case '/': return this.makeToken(token_1.TokenType.SLASH, '/');
            case '%': return this.makeToken(token_1.TokenType.PERCENT, '%');
            case '<': return this.makeToken(token_1.TokenType.LT, '<');
            case '>': return this.makeToken(token_1.TokenType.GT, '>');
            case '!': return this.makeToken(token_1.TokenType.NOT, '!');
            case '&': return this.makeToken(token_1.TokenType.BIT_AND, '&');
            case '|': return this.makeToken(token_1.TokenType.BIT_OR, '|');
            case '^': return this.makeToken(token_1.TokenType.BIT_XOR, '^');
            case '~': return this.makeToken(token_1.TokenType.BIT_NOT, '~');
            case '=': return this.makeToken(token_1.TokenType.ASSIGN, '=');
            case '.': return this.makeToken(token_1.TokenType.DOT, '.');
            case '?': return this.makeToken(token_1.TokenType.QUESTION, '?');
            case '(': return this.makeToken(token_1.TokenType.LPAREN, '(');
            case ')': return this.makeToken(token_1.TokenType.RPAREN, ')');
            case '[': return this.makeToken(token_1.TokenType.LBRACKET, '[');
            case ']': return this.makeToken(token_1.TokenType.RBRACKET, ']');
            case '{': return this.makeToken(token_1.TokenType.LBRACE, '{');
            case '}': return this.makeToken(token_1.TokenType.RBRACE, '}');
            case ',': return this.makeToken(token_1.TokenType.COMMA, ',');
            case ';': return this.makeToken(token_1.TokenType.SEMICOLON, ';');
            case ':': return this.makeToken(token_1.TokenType.COLON, ':');
            case '@': return this.makeToken(token_1.TokenType.AT, '@');
            case '#': return this.makeToken(token_1.TokenType.HASH, '#');
            default:
                return this.makeToken(token_1.TokenType.ILLEGAL, ch);
        }
    }
    /**
     * Tokenize entire input
     */
    tokenize() {
        const tokens = [];
        let token = this.nextToken();
        while (token.type !== token_1.TokenType.EOF) {
            // Skip newlines for now (can be significant later)
            if (token.type !== token_1.TokenType.NEWLINE) {
                tokens.push(token);
            }
            token = this.nextToken();
        }
        tokens.push(token); // Add EOF
        return tokens;
    }
}
exports.Lexer = Lexer;
//# sourceMappingURL=lexer.js.map