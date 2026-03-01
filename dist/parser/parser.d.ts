import * as AST from './ast';
/**
 * Parser - Parses FreeLang tokens into AST
 */
export declare class Parser {
    private tokens;
    private pos;
    private current;
    private peek;
    constructor(input: string);
    /**
     * Advance to next token
     */
    private advance;
    /**
     * Peek at token at given offset from current position
     */
    private peekAt;
    /**
     * Check if current token matches expected type
     */
    private check;
    /**
     * Check if peek token matches expected type
     */
    private checkPeek;
    /**
     * Check if a token type can be used as an identifier
     */
    private isIdentifierLikeToken;
    /**
     * Check if this looks like a struct literal: StructName { field: value }
     * Call when current is LBRACE and we need to distinguish from block statement
     */
    private looksLikeStructLiteral;
    /**
     * Check if current token can be used as an identifier (IDENT or keyword)
     */
    private isIdentifierLike;
    /**
     * Expect an identifier or keyword-as-identifier
     */
    private expectIdentifier;
    /**
     * Consume current token if it matches expected type
     */
    private match;
    /**
     * Expect current token to be of given type, throw error otherwise
     */
    private expect;
    /**
     * Parse entire program
     */
    parse(): AST.Program;
    /**
     * Parse a statement
     */
    private parseStatement;
    /**
     * Parse let/const statement
     */
    private parseLetStatement;
    /**
     * Parse function declaration
     */
    private parseFunctionDeclaration;
    /**
     * Parse public declaration
     */
    private parsePublicDeclaration;
    /**
     * Parse struct declaration
     */
    private parseStructDeclaration;
    /**
     * Parse enum declaration
     */
    private parseEnumDeclaration;
    /**
     * Parse type declaration
     */
    private parseTypeDeclaration;
    /**
     * Parse impl declaration
     */
    private parseImplDeclaration;
    /**
     * Parse method declaration (inside impl block)
     */
    private parseMethodDeclaration;
    /**
     * Parse import statement
     */
    private parseImportStatement;
    /**
     * Parse export statement
     */
    private parseExportStatement;
    /**
     * Parse if statement
     */
    private parseIfStatement;
    /**
     * Parse while statement
     */
    private parseWhileStatement;
    /**
     * Parse for statement
     */
    private parseForStatement;
    /**
     * Parse loop statement
     */
    private parseLoopStatement;
    /**
     * Parse return statement
     */
    private parseReturnStatement;
    /**
     * Parse block statement
     */
    private parseBlockStatement;
    /**
     * Parse expression statement
     */
    private parseExpressionStatement;
    /**
     * Parse expression (with precedence)
     */
    private parseExpression;
    /**
     * Parse primary expression
     */
    private parsePrimaryExpression;
    /**
     * Parse Rust-style closure: |x| expr or |x, y| expr
     */
    private parseRustClosure;
    /**
     * Parse parameter list
     */
    private parseParameterList;
    /**
     * Parse argument list
     */
    private parseArgumentList;
    /**
     * Parse type annotation
     */
    private parseTypeAnnotation;
    /**
     * Parse match expression: match value { pattern => expr, ... }
     */
    private parseMatchExpression;
    /**
     * Parse if expression: if condition { expr } else { expr }
     * If expressions always return a value and require both then and else branches.
     */
    private parseIfExpression;
    /**
     * Parse either a block of statements or a single expression (for if/match arms)
     * Returns the last expression value from a block, or the single expression.
     */
    private parseBlockOrExpression;
    /**
     * Parse match pattern (handles OR patterns with |)
     */
    private parseMatchPattern;
    /**
     * Parse a single match pattern (without OR)
     */
    private parseSinglePattern;
    /**
     * Check if token is a binary operator
     */
    private isBinaryOperator;
    /**
     * Get operator precedence
     */
    private getOperatorPrecedence;
}
//# sourceMappingURL=parser.d.ts.map