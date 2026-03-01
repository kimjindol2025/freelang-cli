/**
 * Token Types for FreeLang
 */
export declare enum TokenType {
    FN = "FN",
    LET = "LET",
    CONST = "CONST",
    IF = "IF",
    ELSE = "ELSE",
    MATCH = "MATCH",
    FOR = "FOR",
    WHILE = "WHILE",
    LOOP = "LOOP",
    BREAK = "BREAK",
    CONTINUE = "CONTINUE",
    RETURN = "RETURN",
    ASYNC = "ASYNC",
    AWAIT = "AWAIT",
    IMPORT = "IMPORT",
    EXPORT = "EXPORT",
    STRUCT = "STRUCT",
    ENUM = "ENUM",
    TYPE = "TYPE",
    TRUE = "TRUE",
    FALSE = "FALSE",
    NULL = "NULL",
    IN = "IN",
    AS = "AS",
    IS = "IS",
    PUB = "PUB",
    MUT = "MUT",
    SELF = "SELF",
    SUPER = "SUPER",
    IMPL = "IMPL",
    IDENT = "IDENT",
    NUMBER = "NUMBER",
    STRING = "STRING",
    CHAR = "CHAR",
    PLUS = "PLUS",// +
    MINUS = "MINUS",// -
    STAR = "STAR",// *
    SLASH = "SLASH",// /
    PERCENT = "PERCENT",// %
    POWER = "POWER",// **
    EQ = "EQ",// ==
    NE = "NE",// !=
    LT = "LT",// <
    GT = "GT",// >
    LE = "LE",// <=
    GE = "GE",// >=
    AND = "AND",// &&
    OR = "OR",// ||
    NOT = "NOT",// !
    BIT_AND = "BIT_AND",// &
    BIT_OR = "BIT_OR",// |
    BIT_XOR = "BIT_XOR",// ^
    BIT_NOT = "BIT_NOT",// ~
    SHL = "SHL",// <<
    SHR = "SHR",// >>
    ASSIGN = "ASSIGN",// =
    PLUS_ASSIGN = "PLUS_ASSIGN",// +=
    MINUS_ASSIGN = "MINUS_ASSIGN",// -=
    STAR_ASSIGN = "STAR_ASSIGN",// *=
    SLASH_ASSIGN = "SLASH_ASSIGN",// /=
    PERCENT_ASSIGN = "PERCENT_ASSIGN",// %=
    RANGE = "RANGE",// ..
    RANGE_INC = "RANGE_INC",// ..=
    DOT = "DOT",// .
    COLON_COLON = "COLON_COLON",// ::
    QUESTION = "QUESTION",// ?
    PIPE_GT = "PIPE_GT",// |>
    LPAREN = "LPAREN",// (
    RPAREN = "RPAREN",// )
    LBRACKET = "LBRACKET",// [
    RBRACKET = "RBRACKET",// ]
    LBRACE = "LBRACE",// {
    RBRACE = "RBRACE",// }
    COMMA = "COMMA",// ,
    SEMICOLON = "SEMICOLON",// ;
    COLON = "COLON",// :
    ARROW = "ARROW",// ->
    FAT_ARROW = "FAT_ARROW",// =>
    AT = "AT",// @
    HASH = "HASH",// #
    EOF = "EOF",
    NEWLINE = "NEWLINE",
    COMMENT = "COMMENT",
    ILLEGAL = "ILLEGAL"
}
/**
 * Token represents a lexical token
 */
export interface Token {
    type: TokenType;
    value: string;
    line: number;
    column: number;
}
/**
 * Keywords map
 */
export declare const KEYWORDS: Record<string, TokenType>;
/**
 * Check if a string is a keyword
 */
export declare function isKeyword(str: string): boolean;
/**
 * Get keyword token type
 */
export declare function getKeyword(str: string): TokenType;
//# sourceMappingURL=token.d.ts.map