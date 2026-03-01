import { Token } from './token';
/**
 * Lexer - Tokenizes FreeLang source code
 */
export declare class Lexer {
    private input;
    private position;
    private line;
    private column;
    private current;
    constructor(input: string);
    /**
     * Read next character
     */
    private readChar;
    /**
     * Peek at next character without consuming
     */
    private peekChar;
    /**
     * Skip whitespace
     */
    private skipWhitespace;
    /**
     * Skip single-line comment
     */
    private skipComment;
    /**
     * Skip multi-line comment
     */
    private skipMultiLineComment;
    /**
     * Read identifier or keyword
     */
    private readIdentifier;
    /**
     * Read number
     */
    private readNumber;
    /**
     * Read string literal
     */
    private readString;
    /**
     * Read char literal (single character in single quotes)
     */
    private readChar_Literal;
    /**
     * Check if character is letter or underscore
     */
    private isLetter;
    /**
     * Check if character is digit
     */
    private isDigit;
    /**
     * Check if character can be part of identifier
     */
    private isIdentifierChar;
    /**
     * Create token
     */
    private makeToken;
    /**
     * Get next token
     */
    nextToken(): Token;
    /**
     * Tokenize entire input
     */
    tokenize(): Token[];
}
//# sourceMappingURL=lexer.d.ts.map