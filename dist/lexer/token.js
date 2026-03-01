"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.KEYWORDS = exports.TokenType = void 0;
exports.isKeyword = isKeyword;
exports.getKeyword = getKeyword;
/**
 * Token Types for FreeLang
 */
var TokenType;
(function (TokenType) {
    // Keywords (29개)
    TokenType["FN"] = "FN";
    TokenType["LET"] = "LET";
    TokenType["CONST"] = "CONST";
    TokenType["IF"] = "IF";
    TokenType["ELSE"] = "ELSE";
    TokenType["MATCH"] = "MATCH";
    TokenType["FOR"] = "FOR";
    TokenType["WHILE"] = "WHILE";
    TokenType["LOOP"] = "LOOP";
    TokenType["BREAK"] = "BREAK";
    TokenType["CONTINUE"] = "CONTINUE";
    TokenType["RETURN"] = "RETURN";
    TokenType["ASYNC"] = "ASYNC";
    TokenType["AWAIT"] = "AWAIT";
    TokenType["IMPORT"] = "IMPORT";
    TokenType["EXPORT"] = "EXPORT";
    TokenType["STRUCT"] = "STRUCT";
    TokenType["ENUM"] = "ENUM";
    TokenType["TYPE"] = "TYPE";
    TokenType["TRUE"] = "TRUE";
    TokenType["FALSE"] = "FALSE";
    TokenType["NULL"] = "NULL";
    TokenType["IN"] = "IN";
    TokenType["AS"] = "AS";
    TokenType["IS"] = "IS";
    TokenType["PUB"] = "PUB";
    TokenType["MUT"] = "MUT";
    TokenType["SELF"] = "SELF";
    TokenType["SUPER"] = "SUPER";
    TokenType["IMPL"] = "IMPL";
    // Identifiers & Literals
    TokenType["IDENT"] = "IDENT";
    TokenType["NUMBER"] = "NUMBER";
    TokenType["STRING"] = "STRING";
    TokenType["CHAR"] = "CHAR";
    // Operators
    TokenType["PLUS"] = "PLUS";
    TokenType["MINUS"] = "MINUS";
    TokenType["STAR"] = "STAR";
    TokenType["SLASH"] = "SLASH";
    TokenType["PERCENT"] = "PERCENT";
    TokenType["POWER"] = "POWER";
    TokenType["EQ"] = "EQ";
    TokenType["NE"] = "NE";
    TokenType["LT"] = "LT";
    TokenType["GT"] = "GT";
    TokenType["LE"] = "LE";
    TokenType["GE"] = "GE";
    TokenType["AND"] = "AND";
    TokenType["OR"] = "OR";
    TokenType["NOT"] = "NOT";
    TokenType["BIT_AND"] = "BIT_AND";
    TokenType["BIT_OR"] = "BIT_OR";
    TokenType["BIT_XOR"] = "BIT_XOR";
    TokenType["BIT_NOT"] = "BIT_NOT";
    TokenType["SHL"] = "SHL";
    TokenType["SHR"] = "SHR";
    TokenType["ASSIGN"] = "ASSIGN";
    TokenType["PLUS_ASSIGN"] = "PLUS_ASSIGN";
    TokenType["MINUS_ASSIGN"] = "MINUS_ASSIGN";
    TokenType["STAR_ASSIGN"] = "STAR_ASSIGN";
    TokenType["SLASH_ASSIGN"] = "SLASH_ASSIGN";
    TokenType["PERCENT_ASSIGN"] = "PERCENT_ASSIGN";
    TokenType["RANGE"] = "RANGE";
    TokenType["RANGE_INC"] = "RANGE_INC";
    TokenType["DOT"] = "DOT";
    TokenType["COLON_COLON"] = "COLON_COLON";
    TokenType["QUESTION"] = "QUESTION";
    TokenType["PIPE_GT"] = "PIPE_GT";
    // Delimiters
    TokenType["LPAREN"] = "LPAREN";
    TokenType["RPAREN"] = "RPAREN";
    TokenType["LBRACKET"] = "LBRACKET";
    TokenType["RBRACKET"] = "RBRACKET";
    TokenType["LBRACE"] = "LBRACE";
    TokenType["RBRACE"] = "RBRACE";
    TokenType["COMMA"] = "COMMA";
    TokenType["SEMICOLON"] = "SEMICOLON";
    TokenType["COLON"] = "COLON";
    TokenType["ARROW"] = "ARROW";
    TokenType["FAT_ARROW"] = "FAT_ARROW";
    TokenType["AT"] = "AT";
    TokenType["HASH"] = "HASH";
    // Special
    TokenType["EOF"] = "EOF";
    TokenType["NEWLINE"] = "NEWLINE";
    TokenType["COMMENT"] = "COMMENT";
    TokenType["ILLEGAL"] = "ILLEGAL";
})(TokenType || (exports.TokenType = TokenType = {}));
/**
 * Keywords map
 */
exports.KEYWORDS = {
    'fn': TokenType.FN,
    'let': TokenType.LET,
    'const': TokenType.CONST,
    'if': TokenType.IF,
    'else': TokenType.ELSE,
    'match': TokenType.MATCH,
    'for': TokenType.FOR,
    'while': TokenType.WHILE,
    'loop': TokenType.LOOP,
    'break': TokenType.BREAK,
    'continue': TokenType.CONTINUE,
    'return': TokenType.RETURN,
    'async': TokenType.ASYNC,
    'await': TokenType.AWAIT,
    'import': TokenType.IMPORT,
    'export': TokenType.EXPORT,
    'struct': TokenType.STRUCT,
    'enum': TokenType.ENUM,
    'type': TokenType.TYPE,
    'true': TokenType.TRUE,
    'false': TokenType.FALSE,
    'null': TokenType.NULL,
    'in': TokenType.IN,
    'as': TokenType.AS,
    'is': TokenType.IS,
    'pub': TokenType.PUB,
    'mut': TokenType.MUT,
    'self': TokenType.SELF,
    'super': TokenType.SUPER,
    'impl': TokenType.IMPL
};
/**
 * Check if a string is a keyword
 */
function isKeyword(str) {
    return str in exports.KEYWORDS;
}
/**
 * Get keyword token type
 */
function getKeyword(str) {
    return exports.KEYWORDS[str] || TokenType.IDENT;
}
//# sourceMappingURL=token.js.map