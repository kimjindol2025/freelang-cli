"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Parser = void 0;
const lexer_1 = require("../lexer/lexer");
const token_1 = require("../lexer/token");
/**
 * Parser - Parses FreeLang tokens into AST
 */
class Parser {
    constructor(input) {
        const lexer = new lexer_1.Lexer(input);
        // Pre-tokenize all tokens (skip newlines)
        this.tokens = [];
        let token = lexer.nextToken();
        while (token.type !== token_1.TokenType.EOF) {
            if (token.type !== token_1.TokenType.NEWLINE) {
                this.tokens.push(token);
            }
            token = lexer.nextToken();
        }
        this.tokens.push(token); // Add EOF
        this.pos = 0;
        this.current = this.tokens[0];
        this.peek = this.tokens.length > 1 ? this.tokens[1] : this.current;
    }
    /**
     * Advance to next token
     */
    advance() {
        this.pos++;
        if (this.pos < this.tokens.length) {
            this.current = this.tokens[this.pos];
            this.peek = this.pos + 1 < this.tokens.length ? this.tokens[this.pos + 1] : this.current;
        }
    }
    /**
     * Peek at token at given offset from current position
     */
    peekAt(offset) {
        const idx = this.pos + offset;
        if (idx < this.tokens.length) {
            return this.tokens[idx];
        }
        return this.tokens[this.tokens.length - 1]; // EOF
    }
    /**
     * Check if current token matches expected type
     */
    check(type) {
        return this.current.type === type;
    }
    /**
     * Check if peek token matches expected type
     */
    checkPeek(type) {
        return this.peek.type === type;
    }
    /**
     * Check if a token type can be used as an identifier
     */
    isIdentifierLikeToken(type) {
        const keywordAsIdent = [
            token_1.TokenType.IDENT, token_1.TokenType.TYPE, token_1.TokenType.SELF,
            token_1.TokenType.TRUE, token_1.TokenType.FALSE,
            token_1.TokenType.FN, token_1.TokenType.LET, token_1.TokenType.CONST,
            token_1.TokenType.IF, token_1.TokenType.ELSE, token_1.TokenType.WHILE, token_1.TokenType.FOR,
            token_1.TokenType.RETURN, token_1.TokenType.BREAK, token_1.TokenType.CONTINUE,
            token_1.TokenType.STRUCT, token_1.TokenType.ENUM, token_1.TokenType.IMPL,
            token_1.TokenType.PUB, token_1.TokenType.MUT, token_1.TokenType.IN,
            token_1.TokenType.MATCH, token_1.TokenType.LOOP, token_1.TokenType.AS,
            token_1.TokenType.IMPORT, token_1.TokenType.EXPORT
        ];
        return keywordAsIdent.includes(type);
    }
    /**
     * Check if this looks like a struct literal: StructName { field: value }
     * Call when current is LBRACE and we need to distinguish from block statement
     */
    looksLikeStructLiteral() {
        // If peek is IDENT-like and the token after is COLON, COMMA, or RBRACE
        // Pattern: StructName { field: value }
        // current = LBRACE, peek = first token inside braces
        if (this.isIdentifierLikeToken(this.peek.type)) {
            // Check if the token after the IDENT is a COLON (full syntax)
            // or COMMA/RBRACE (shorthand syntax: { field } means { field: field })
            const afterIdent = this.peekAt(2);
            return afterIdent.type === token_1.TokenType.COLON ||
                afterIdent.type === token_1.TokenType.COMMA ||
                afterIdent.type === token_1.TokenType.RBRACE;
        }
        // Empty struct literal: StructName {}
        if (this.peek.type === token_1.TokenType.RBRACE) {
            return true;
        }
        return false;
    }
    /**
     * Check if current token can be used as an identifier (IDENT or keyword)
     */
    isIdentifierLike() {
        // Keywords that can be used as field/property names
        const keywordAsIdent = [
            token_1.TokenType.TYPE, token_1.TokenType.SELF,
            token_1.TokenType.TRUE, token_1.TokenType.FALSE,
            token_1.TokenType.FN, token_1.TokenType.LET, token_1.TokenType.CONST,
            token_1.TokenType.IF, token_1.TokenType.ELSE, token_1.TokenType.WHILE, token_1.TokenType.FOR,
            token_1.TokenType.RETURN, token_1.TokenType.BREAK, token_1.TokenType.CONTINUE,
            token_1.TokenType.STRUCT, token_1.TokenType.ENUM, token_1.TokenType.IMPL,
            token_1.TokenType.PUB, token_1.TokenType.MUT, token_1.TokenType.IN,
            token_1.TokenType.MATCH, token_1.TokenType.LOOP, token_1.TokenType.AS,
            token_1.TokenType.IMPORT, token_1.TokenType.EXPORT
        ];
        return this.check(token_1.TokenType.IDENT) || keywordAsIdent.includes(this.current.type);
    }
    /**
     * Expect an identifier or keyword-as-identifier
     */
    expectIdentifier(message) {
        if (!this.isIdentifierLike()) {
            throw new Error(`${message} at line ${this.current.line}, column ${this.current.column}`);
        }
        const token = this.current;
        this.advance();
        return token;
    }
    /**
     * Consume current token if it matches expected type
     */
    match(...types) {
        for (const type of types) {
            if (this.check(type)) {
                this.advance();
                return true;
            }
        }
        return false;
    }
    /**
     * Expect current token to be of given type, throw error otherwise
     */
    expect(type, message) {
        if (!this.check(type)) {
            throw new Error(`${message} at line ${this.current.line}, column ${this.current.column}`);
        }
        const token = this.current;
        this.advance();
        return token;
    }
    /**
     * Parse entire program
     */
    parse() {
        const statements = [];
        while (!this.check(token_1.TokenType.EOF)) {
            statements.push(this.parseStatement());
        }
        return {
            kind: 'Program',
            statements,
            line: 1,
            column: 1
        };
    }
    /**
     * Parse a statement
     */
    parseStatement() {
        // Variable declaration
        // Rule: Immutable by Default
        // - let x = ... → immutable
        // - let mut x = ... → mutable
        // - const x = ... → immutable
        if (this.check(token_1.TokenType.LET) || this.check(token_1.TokenType.CONST)) {
            const isConst = this.current.type === token_1.TokenType.CONST;
            this.advance();
            // Both let and const are immutable by default
            // mut keyword makes it mutable
            return this.parseLetStatement(false);
        }
        // Function declaration
        if (this.match(token_1.TokenType.FN)) {
            return this.parseFunctionDeclaration(false);
        }
        // Async function
        if (this.match(token_1.TokenType.ASYNC)) {
            this.expect(token_1.TokenType.FN, 'Expected "fn" after "async"');
            return this.parseFunctionDeclaration(true);
        }
        // Public declaration
        if (this.match(token_1.TokenType.PUB)) {
            return this.parsePublicDeclaration();
        }
        // Struct declaration
        if (this.match(token_1.TokenType.STRUCT)) {
            return this.parseStructDeclaration(false);
        }
        // Enum declaration
        if (this.match(token_1.TokenType.ENUM)) {
            return this.parseEnumDeclaration(false);
        }
        // Type declaration
        if (this.match(token_1.TokenType.TYPE)) {
            return this.parseTypeDeclaration(false);
        }
        // Impl declaration
        if (this.match(token_1.TokenType.IMPL)) {
            return this.parseImplDeclaration();
        }
        // Import statement
        if (this.match(token_1.TokenType.IMPORT)) {
            return this.parseImportStatement();
        }
        // Export statement
        if (this.match(token_1.TokenType.EXPORT)) {
            return this.parseExportStatement();
        }
        // If statement
        if (this.match(token_1.TokenType.IF)) {
            return this.parseIfStatement();
        }
        // While loop
        if (this.match(token_1.TokenType.WHILE)) {
            return this.parseWhileStatement();
        }
        // For loop
        if (this.match(token_1.TokenType.FOR)) {
            return this.parseForStatement();
        }
        // Loop
        if (this.match(token_1.TokenType.LOOP)) {
            return this.parseLoopStatement();
        }
        // Break
        if (this.match(token_1.TokenType.BREAK)) {
            this.match(token_1.TokenType.SEMICOLON);
            return {
                kind: 'Statement',
                stmtKind: 'BreakStatement',
                line: this.current.line,
                column: this.current.column
            };
        }
        // Continue
        if (this.match(token_1.TokenType.CONTINUE)) {
            this.match(token_1.TokenType.SEMICOLON);
            return {
                kind: 'Statement',
                stmtKind: 'ContinueStatement',
                line: this.current.line,
                column: this.current.column
            };
        }
        // Return
        if (this.match(token_1.TokenType.RETURN)) {
            return this.parseReturnStatement();
        }
        // Block
        if (this.check(token_1.TokenType.LBRACE)) {
            return this.parseBlockStatement();
        }
        // Expression statement
        return this.parseExpressionStatement();
    }
    /**
     * Parse let/const statement
     */
    parseLetStatement(isMutable) {
        const line = this.current.line;
        const column = this.current.column;
        // Check for 'mut' keyword (let mut x = ...)
        if (this.match(token_1.TokenType.MUT)) {
            isMutable = true;
        }
        const name = this.expect(token_1.TokenType.IDENT, 'Expected identifier').value;
        let typeAnnotation;
        if (this.match(token_1.TokenType.COLON)) {
            typeAnnotation = this.parseTypeAnnotation();
        }
        let initializer;
        if (this.match(token_1.TokenType.ASSIGN)) {
            initializer = this.parseExpression();
        }
        this.match(token_1.TokenType.SEMICOLON);
        return {
            kind: 'Statement',
            stmtKind: 'LetStatement',
            name,
            typeAnnotation,
            initializer,
            mutable: isMutable,
            line,
            column
        };
    }
    /**
     * Parse function declaration
     */
    parseFunctionDeclaration(isAsync) {
        const line = this.current.line;
        const column = this.current.column;
        const name = this.expectIdentifier('Expected function name').value;
        this.expect(token_1.TokenType.LPAREN, 'Expected "(" after function name');
        const params = this.parseParameterList();
        this.expect(token_1.TokenType.RPAREN, 'Expected ")" after parameters');
        let returnType;
        if (this.match(token_1.TokenType.ARROW)) {
            returnType = this.parseTypeAnnotation();
        }
        const body = this.parseBlockStatement();
        return {
            kind: 'Statement',
            stmtKind: 'FunctionDeclaration',
            name,
            params,
            returnType,
            body,
            isAsync,
            isPublic: false,
            line,
            column
        };
    }
    /**
     * Parse public declaration
     */
    parsePublicDeclaration() {
        if (this.match(token_1.TokenType.FN)) {
            const fn = this.parseFunctionDeclaration(false);
            fn.isPublic = true;
            return fn;
        }
        if (this.match(token_1.TokenType.STRUCT)) {
            const struct = this.parseStructDeclaration(true);
            return struct;
        }
        if (this.match(token_1.TokenType.ENUM)) {
            const enumDecl = this.parseEnumDeclaration(true);
            return enumDecl;
        }
        if (this.match(token_1.TokenType.TYPE)) {
            const typeDecl = this.parseTypeDeclaration(true);
            return typeDecl;
        }
        throw new Error(`Expected declaration after "pub" at line ${this.current.line}`);
    }
    /**
     * Parse struct declaration
     */
    parseStructDeclaration(isPublic) {
        const line = this.current.line;
        const column = this.current.column;
        const name = this.expect(token_1.TokenType.IDENT, 'Expected struct name').value;
        this.expect(token_1.TokenType.LBRACE, 'Expected "{" after struct name');
        const fields = [];
        while (!this.check(token_1.TokenType.RBRACE) && !this.check(token_1.TokenType.EOF)) {
            const fieldPublic = this.match(token_1.TokenType.PUB);
            const fieldName = this.expectIdentifier('Expected field name').value;
            this.expect(token_1.TokenType.COLON, 'Expected ":" after field name');
            const fieldType = this.parseTypeAnnotation();
            fields.push({ name: fieldName, type: fieldType, isPublic: fieldPublic });
            if (!this.match(token_1.TokenType.COMMA)) {
                break;
            }
        }
        this.expect(token_1.TokenType.RBRACE, 'Expected "}" after struct fields');
        return {
            kind: 'Statement',
            stmtKind: 'StructDeclaration',
            name,
            fields,
            isPublic,
            line,
            column
        };
    }
    /**
     * Parse enum declaration
     */
    parseEnumDeclaration(isPublic) {
        const line = this.current.line;
        const column = this.current.column;
        const name = this.expect(token_1.TokenType.IDENT, 'Expected enum name').value;
        this.expect(token_1.TokenType.LBRACE, 'Expected "{" after enum name');
        const variants = [];
        while (!this.check(token_1.TokenType.RBRACE) && !this.check(token_1.TokenType.EOF)) {
            const variantName = this.expect(token_1.TokenType.IDENT, 'Expected variant name').value;
            let value;
            if (this.match(token_1.TokenType.ASSIGN)) {
                value = this.parseExpression();
            }
            variants.push({ name: variantName, value });
            if (!this.match(token_1.TokenType.COMMA)) {
                break;
            }
        }
        this.expect(token_1.TokenType.RBRACE, 'Expected "}" after enum variants');
        return {
            kind: 'Statement',
            stmtKind: 'EnumDeclaration',
            name,
            variants,
            isPublic,
            line,
            column
        };
    }
    /**
     * Parse type declaration
     */
    parseTypeDeclaration(isPublic) {
        const line = this.current.line;
        const column = this.current.column;
        const name = this.expect(token_1.TokenType.IDENT, 'Expected type name').value;
        this.expect(token_1.TokenType.ASSIGN, 'Expected "=" after type name');
        const type = this.parseTypeAnnotation();
        this.match(token_1.TokenType.SEMICOLON);
        return {
            kind: 'Statement',
            stmtKind: 'TypeDeclaration',
            name,
            type,
            isPublic,
            line,
            column
        };
    }
    /**
     * Parse impl declaration
     */
    parseImplDeclaration() {
        const line = this.current.line;
        const column = this.current.column;
        const structName = this.expect(token_1.TokenType.IDENT, 'Expected struct name after "impl"').value;
        this.expect(token_1.TokenType.LBRACE, 'Expected "{" after struct name');
        const methods = [];
        while (!this.check(token_1.TokenType.RBRACE) && !this.check(token_1.TokenType.EOF)) {
            const methodPublic = this.match(token_1.TokenType.PUB);
            this.expect(token_1.TokenType.FN, 'Expected "fn" in impl block');
            methods.push(this.parseMethodDeclaration(methodPublic));
        }
        this.expect(token_1.TokenType.RBRACE, 'Expected "}" after impl block');
        return {
            kind: 'Statement',
            stmtKind: 'ImplDeclaration',
            structName,
            methods,
            line,
            column
        };
    }
    /**
     * Parse method declaration (inside impl block)
     */
    parseMethodDeclaration(isPublic) {
        const line = this.current.line;
        const column = this.current.column;
        const name = this.expectIdentifier('Expected method name').value;
        this.expect(token_1.TokenType.LPAREN, 'Expected "(" after method name');
        let hasSelf = false;
        let selfMutable = false;
        const params = [];
        // Check for self parameter
        if (this.check(token_1.TokenType.SELF) || this.check(token_1.TokenType.MUT) || this.check(token_1.TokenType.BIT_AND)) {
            hasSelf = true;
            // &mut self or &self or mut self or self
            if (this.match(token_1.TokenType.BIT_AND)) {
                // &self or &mut self
                if (this.match(token_1.TokenType.MUT)) {
                    selfMutable = true;
                }
                this.expect(token_1.TokenType.SELF, 'Expected "self" after "&" or "&mut"');
            }
            else if (this.match(token_1.TokenType.MUT)) {
                // mut self
                selfMutable = true;
                this.expect(token_1.TokenType.SELF, 'Expected "self" after "mut"');
            }
            else {
                // self
                this.expect(token_1.TokenType.SELF, 'Expected "self"');
            }
            // Check for comma after self
            this.match(token_1.TokenType.COMMA);
        }
        // Parse remaining parameters
        while (!this.check(token_1.TokenType.RPAREN) && !this.check(token_1.TokenType.EOF)) {
            const mutable = this.match(token_1.TokenType.MUT);
            const paramName = this.expectIdentifier('Expected parameter name').value;
            let type;
            if (this.match(token_1.TokenType.COLON)) {
                type = this.parseTypeAnnotation();
            }
            params.push({ name: paramName, type, mutable });
            if (!this.match(token_1.TokenType.COMMA)) {
                break;
            }
        }
        this.expect(token_1.TokenType.RPAREN, 'Expected ")" after parameters');
        let returnType;
        if (this.match(token_1.TokenType.ARROW)) {
            returnType = this.parseTypeAnnotation();
        }
        const body = this.parseBlockStatement();
        return {
            name,
            params,
            returnType,
            body,
            hasSelf,
            selfMutable,
            isPublic,
            line,
            column
        };
    }
    /**
     * Parse import statement
     */
    parseImportStatement() {
        const line = this.current.line;
        const column = this.current.column;
        this.expect(token_1.TokenType.LBRACE, 'Expected "{" after "import"');
        const imports = [];
        while (!this.check(token_1.TokenType.RBRACE) && !this.check(token_1.TokenType.EOF)) {
            const name = this.expect(token_1.TokenType.IDENT, 'Expected identifier').value;
            let alias;
            if (this.match(token_1.TokenType.AS)) {
                alias = this.expect(token_1.TokenType.IDENT, 'Expected alias').value;
            }
            imports.push({ name, alias });
            if (!this.match(token_1.TokenType.COMMA)) {
                break;
            }
        }
        this.expect(token_1.TokenType.RBRACE, 'Expected "}" after imports');
        this.expect(token_1.TokenType.IDENT, 'Expected "from"'); // TODO: add FROM keyword
        const module = this.expect(token_1.TokenType.STRING, 'Expected module path').value;
        this.match(token_1.TokenType.SEMICOLON);
        return {
            kind: 'Statement',
            stmtKind: 'ImportStatement',
            imports,
            module,
            line,
            column
        };
    }
    /**
     * Parse export statement
     */
    parseExportStatement() {
        const line = this.current.line;
        const column = this.current.column;
        const declaration = this.parseStatement();
        return {
            kind: 'Statement',
            stmtKind: 'ExportStatement',
            declaration,
            line,
            column
        };
    }
    /**
     * Parse if statement
     */
    parseIfStatement() {
        const line = this.current.line;
        const column = this.current.column;
        const condition = this.parseExpression();
        const thenBranch = this.parseBlockStatement();
        let elseBranch;
        if (this.match(token_1.TokenType.ELSE)) {
            if (this.check(token_1.TokenType.IF)) {
                this.advance();
                elseBranch = this.parseIfStatement();
            }
            else {
                elseBranch = this.parseBlockStatement();
            }
        }
        return {
            kind: 'Statement',
            stmtKind: 'IfStatement',
            condition,
            thenBranch,
            elseBranch,
            line,
            column
        };
    }
    /**
     * Parse while statement
     */
    parseWhileStatement() {
        const line = this.current.line;
        const column = this.current.column;
        const condition = this.parseExpression();
        const body = this.parseBlockStatement();
        return {
            kind: 'Statement',
            stmtKind: 'WhileStatement',
            condition,
            body,
            line,
            column
        };
    }
    /**
     * Parse for statement
     */
    parseForStatement() {
        const line = this.current.line;
        const column = this.current.column;
        const variable = this.expect(token_1.TokenType.IDENT, 'Expected variable name').value;
        this.expect(token_1.TokenType.IN, 'Expected "in" after variable');
        const iterable = this.parseExpression();
        const body = this.parseBlockStatement();
        return {
            kind: 'Statement',
            stmtKind: 'ForStatement',
            variable,
            iterable,
            body,
            line,
            column
        };
    }
    /**
     * Parse loop statement
     */
    parseLoopStatement() {
        const line = this.current.line;
        const column = this.current.column;
        const body = this.parseBlockStatement();
        return {
            kind: 'Statement',
            stmtKind: 'LoopStatement',
            body,
            line,
            column
        };
    }
    /**
     * Parse return statement
     */
    parseReturnStatement() {
        const line = this.current.line;
        const column = this.current.column;
        let value;
        if (!this.check(token_1.TokenType.SEMICOLON)) {
            value = this.parseExpression();
        }
        this.match(token_1.TokenType.SEMICOLON);
        return {
            kind: 'Statement',
            stmtKind: 'ReturnStatement',
            value,
            line,
            column
        };
    }
    /**
     * Parse block statement
     */
    parseBlockStatement() {
        const line = this.current.line;
        const column = this.current.column;
        this.expect(token_1.TokenType.LBRACE, 'Expected "{"');
        const statements = [];
        while (!this.check(token_1.TokenType.RBRACE) && !this.check(token_1.TokenType.EOF)) {
            statements.push(this.parseStatement());
        }
        this.expect(token_1.TokenType.RBRACE, 'Expected "}"');
        return {
            kind: 'Statement',
            stmtKind: 'BlockStatement',
            statements,
            line,
            column
        };
    }
    /**
     * Parse expression statement
     */
    parseExpressionStatement() {
        const line = this.current.line;
        const column = this.current.column;
        const expression = this.parseExpression();
        this.match(token_1.TokenType.SEMICOLON);
        return {
            kind: 'Statement',
            stmtKind: 'ExpressionStatement',
            expression,
            line,
            column
        };
    }
    /**
     * Parse expression (with precedence)
     */
    parseExpression(precedence = 0) {
        let left = this.parsePrimaryExpression();
        while (true) {
            const prec = this.getOperatorPrecedence(this.current.type);
            if (prec < precedence) {
                break;
            }
            // Binary operators
            if (this.isBinaryOperator(this.current.type)) {
                const operator = this.current.value;
                const line = this.current.line;
                const column = this.current.column;
                this.advance();
                const right = this.parseExpression(prec + 1);
                left = {
                    kind: 'Expression',
                    exprKind: 'BinaryExpression',
                    operator,
                    left,
                    right,
                    line,
                    column
                };
                continue;
            }
            // Range operator
            if (this.check(token_1.TokenType.RANGE) || this.check(token_1.TokenType.RANGE_INC)) {
                const inclusive = this.current.type === token_1.TokenType.RANGE_INC;
                const line = this.current.line;
                const column = this.current.column;
                this.advance();
                const end = this.parseExpression(prec + 1);
                left = {
                    kind: 'Expression',
                    exprKind: 'RangeExpression',
                    start: left,
                    end,
                    inclusive,
                    line,
                    column
                };
                continue;
            }
            // Call expression
            if (this.match(token_1.TokenType.LPAREN)) {
                const args = this.parseArgumentList();
                this.expect(token_1.TokenType.RPAREN, 'Expected ")" after arguments');
                left = {
                    kind: 'Expression',
                    exprKind: 'CallExpression',
                    callee: left,
                    args,
                    line: left.line,
                    column: left.column
                };
                continue;
            }
            // Member expression
            if (this.match(token_1.TokenType.DOT)) {
                const property = this.expectIdentifier('Expected property name');
                left = {
                    kind: 'Expression',
                    exprKind: 'MemberExpression',
                    object: left,
                    property: {
                        kind: 'Expression',
                        exprKind: 'Identifier',
                        name: property.value,
                        line: property.line,
                        column: property.column
                    },
                    computed: false,
                    line: left.line,
                    column: left.column
                };
                continue;
            }
            // Index expression
            if (this.match(token_1.TokenType.LBRACKET)) {
                const property = this.parseExpression();
                this.expect(token_1.TokenType.RBRACKET, 'Expected "]"');
                left = {
                    kind: 'Expression',
                    exprKind: 'MemberExpression',
                    object: left,
                    property,
                    computed: true,
                    line: left.line,
                    column: left.column
                };
                continue;
            }
            // Struct literal: StructName { field: value } or StructName { field }
            // Need to distinguish from block statement (for loops, etc.)
            if (this.check(token_1.TokenType.LBRACE) && left.exprKind === 'Identifier' && this.looksLikeStructLiteral()) {
                this.advance(); // consume {
                const structName = left.name;
                const properties = [];
                while (!this.check(token_1.TokenType.RBRACE) && !this.check(token_1.TokenType.EOF)) {
                    const keyToken = this.expectIdentifier('Expected field name');
                    const key = keyToken.value;
                    let value;
                    if (this.match(token_1.TokenType.COLON)) {
                        // Full syntax: field: value
                        value = this.parseExpression();
                    }
                    else {
                        // Shorthand syntax: field (same as field: field)
                        value = {
                            kind: 'Expression',
                            exprKind: 'Identifier',
                            name: key,
                            line: keyToken.line,
                            column: keyToken.column
                        };
                    }
                    properties.push({ key, value });
                    if (!this.match(token_1.TokenType.COMMA)) {
                        break;
                    }
                }
                this.expect(token_1.TokenType.RBRACE, 'Expected "}"');
                left = {
                    kind: 'Expression',
                    exprKind: 'ObjectLiteral',
                    structName,
                    properties,
                    line: left.line,
                    column: left.column
                };
                continue;
            }
            break;
        }
        return left;
    }
    /**
     * Parse primary expression
     */
    parsePrimaryExpression() {
        const line = this.current.line;
        const column = this.current.column;
        // Rust-style closure: |x| expr or |x, y| expr
        if (this.match(token_1.TokenType.BIT_OR)) {
            return this.parseRustClosure(line, column);
        }
        // Number literal
        if (this.check(token_1.TokenType.NUMBER)) {
            const value = parseFloat(this.current.value);
            const raw = this.current.value;
            this.advance();
            return {
                kind: 'Expression',
                exprKind: 'NumberLiteral',
                value,
                raw,
                line,
                column
            };
        }
        // String literal
        if (this.check(token_1.TokenType.STRING)) {
            const value = this.current.value;
            this.advance();
            return {
                kind: 'Expression',
                exprKind: 'StringLiteral',
                value,
                line,
                column
            };
        }
        // Char literal
        if (this.check(token_1.TokenType.CHAR)) {
            const value = this.current.value;
            this.advance();
            return {
                kind: 'Expression',
                exprKind: 'CharLiteral',
                value,
                line,
                column
            };
        }
        // Boolean literal
        if (this.check(token_1.TokenType.TRUE) || this.check(token_1.TokenType.FALSE)) {
            const value = this.current.type === token_1.TokenType.TRUE;
            this.advance();
            return {
                kind: 'Expression',
                exprKind: 'BooleanLiteral',
                value,
                line,
                column
            };
        }
        // Null literal
        if (this.match(token_1.TokenType.NULL)) {
            return {
                kind: 'Expression',
                exprKind: 'NullLiteral',
                line,
                column
            };
        }
        // Match expression
        if (this.match(token_1.TokenType.MATCH)) {
            return this.parseMatchExpression(line, column);
        }
        // If expression (if used in expression context)
        if (this.match(token_1.TokenType.IF)) {
            return this.parseIfExpression(line, column);
        }
        // Identifier (including 'self' and keywords used as identifiers)
        if (this.isIdentifierLike()) {
            const name = this.current.value;
            this.advance();
            // Check for static method call: Type::method
            if (this.match(token_1.TokenType.COLON_COLON)) {
                const methodName = this.expectIdentifier('Expected method name after "::"').value;
                return {
                    kind: 'Expression',
                    exprKind: 'StaticMethodExpression',
                    typeName: name,
                    methodName,
                    line,
                    column
                };
            }
            return {
                kind: 'Expression',
                exprKind: 'Identifier',
                name,
                line,
                column
            };
        }
        // Unary expression: parse operand with postfix operations
        if (this.check(token_1.TokenType.MINUS) || this.check(token_1.TokenType.NOT) || this.check(token_1.TokenType.BIT_NOT)) {
            const operator = this.current.value;
            this.advance();
            // Precedence 14 includes postfix (.x, [i], ()) at 15 but excludes binary ops
            const operand = this.parseExpression(14);
            return {
                kind: 'Expression',
                exprKind: 'UnaryExpression',
                operator,
                operand,
                line,
                column
            };
        }
        // Parenthesized expression, tuple, or unit value ()
        if (this.match(token_1.TokenType.LPAREN)) {
            // Check for unit value: ()
            if (this.check(token_1.TokenType.RPAREN)) {
                this.advance(); // consume )
                return {
                    kind: 'Expression',
                    exprKind: 'UnitLiteral',
                    line,
                    column
                };
            }
            const firstExpr = this.parseExpression();
            // Check if it's a tuple: (expr1, expr2, ...)
            if (this.match(token_1.TokenType.COMMA)) {
                const elements = [firstExpr];
                do {
                    elements.push(this.parseExpression());
                } while (this.match(token_1.TokenType.COMMA));
                this.expect(token_1.TokenType.RPAREN, 'Expected ")" after tuple');
                return {
                    kind: 'Expression',
                    exprKind: 'TupleLiteral',
                    elements,
                    line,
                    column
                };
            }
            this.expect(token_1.TokenType.RPAREN, 'Expected ")"');
            return firstExpr;
        }
        // Array literal
        if (this.match(token_1.TokenType.LBRACKET)) {
            const elements = this.parseArgumentList();
            this.expect(token_1.TokenType.RBRACKET, 'Expected "]"');
            return {
                kind: 'Expression',
                exprKind: 'ArrayLiteral',
                elements,
                line,
                column
            };
        }
        // Object literal
        if (this.match(token_1.TokenType.LBRACE)) {
            const properties = [];
            while (!this.check(token_1.TokenType.RBRACE) && !this.check(token_1.TokenType.EOF)) {
                const key = this.expect(token_1.TokenType.IDENT, 'Expected property key').value;
                this.expect(token_1.TokenType.COLON, 'Expected ":"');
                const value = this.parseExpression();
                properties.push({ key, value });
                if (!this.match(token_1.TokenType.COMMA)) {
                    break;
                }
            }
            this.expect(token_1.TokenType.RBRACE, 'Expected "}"');
            return {
                kind: 'Expression',
                exprKind: 'ObjectLiteral',
                properties,
                line,
                column
            };
        }
        throw new Error(`Unexpected token: ${this.current.value} at line ${line}, column ${column}`);
    }
    /**
     * Parse Rust-style closure: |x| expr or |x, y| expr
     */
    parseRustClosure(line, column) {
        const params = [];
        // Parse parameters until we see closing |
        if (!this.check(token_1.TokenType.BIT_OR)) {
            do {
                const mutable = this.match(token_1.TokenType.MUT);
                const paramName = this.expectIdentifier('Expected parameter name');
                let type;
                if (this.match(token_1.TokenType.COLON)) {
                    type = this.parseTypeAnnotation();
                }
                params.push({
                    name: paramName.value,
                    type,
                    mutable
                });
            } while (this.match(token_1.TokenType.COMMA));
        }
        this.expect(token_1.TokenType.BIT_OR, 'Expected "|" after closure parameters');
        // Parse body - either a block or a single expression
        let body;
        if (this.check(token_1.TokenType.LBRACE)) {
            body = this.parseBlockStatement();
        }
        else {
            body = this.parseExpression();
        }
        return {
            kind: 'Expression',
            exprKind: 'LambdaExpression',
            params,
            body,
            line,
            column
        };
    }
    /**
     * Parse parameter list
     */
    parseParameterList() {
        const params = [];
        while (!this.check(token_1.TokenType.RPAREN) && !this.check(token_1.TokenType.EOF)) {
            const mutable = this.match(token_1.TokenType.MUT);
            const name = this.expectIdentifier('Expected parameter name').value;
            let type;
            if (this.match(token_1.TokenType.COLON)) {
                type = this.parseTypeAnnotation();
            }
            params.push({ name, type, mutable });
            if (!this.match(token_1.TokenType.COMMA)) {
                break;
            }
        }
        return params;
    }
    /**
     * Parse argument list
     */
    parseArgumentList() {
        const args = [];
        while (!this.check(token_1.TokenType.RPAREN) && !this.check(token_1.TokenType.RBRACKET) && !this.check(token_1.TokenType.EOF)) {
            args.push(this.parseExpression());
            if (!this.match(token_1.TokenType.COMMA)) {
                break;
            }
        }
        return args;
    }
    /**
     * Parse type annotation
     */
    parseTypeAnnotation() {
        // Unit type: () or Tuple type: (T1, T2, ...)
        if (this.check(token_1.TokenType.LPAREN)) {
            this.advance(); // consume (
            // Unit type: ()
            if (this.check(token_1.TokenType.RPAREN)) {
                this.advance();
                return {
                    kind: 'TypeAnnotation',
                    typeKind: 'PrimitiveType',
                    name: 'void'
                };
            }
            // Tuple type: (T1, T2, ...)
            const elementTypes = [];
            elementTypes.push(this.parseTypeAnnotation());
            while (this.match(token_1.TokenType.COMMA)) {
                elementTypes.push(this.parseTypeAnnotation());
            }
            this.expect(token_1.TokenType.RPAREN, 'Expected ")" after tuple type');
            return {
                kind: 'TypeAnnotation',
                typeKind: 'TupleType',
                elementTypes
            };
        }
        // Array type: [T] syntax
        if (this.match(token_1.TokenType.LBRACKET)) {
            const elementType = this.parseTypeAnnotation();
            this.expect(token_1.TokenType.RBRACKET, 'Expected "]" after array element type');
            return {
                kind: 'TypeAnnotation',
                typeKind: 'ArrayType',
                elementType
            };
        }
        // Primitive types and named types
        if (this.check(token_1.TokenType.IDENT)) {
            const name = this.current.value;
            this.advance();
            // Check if primitive first
            const isPrimitive = name === 'number' || name === 'string' || name === 'bool' || name === 'void' || name === 'char';
            // Generic type: Type<T, U, ...>
            if (this.match(token_1.TokenType.LT)) {
                const typeArgs = [];
                do {
                    typeArgs.push(this.parseTypeAnnotation());
                } while (this.match(token_1.TokenType.COMMA));
                // Handle >> as two > tokens for nested generics like Option<Box<T>>
                if (this.check(token_1.TokenType.SHR)) {
                    // Replace >> with single > by creating a synthetic token
                    this.current = {
                        type: token_1.TokenType.GT,
                        value: '>',
                        line: this.current.line,
                        column: this.current.column + 1
                    };
                }
                else {
                    this.expect(token_1.TokenType.GT, 'Expected ">" after type arguments');
                }
                return {
                    kind: 'TypeAnnotation',
                    typeKind: 'GenericType',
                    name,
                    typeArgs
                };
            }
            // Array type: T[] syntax
            if (this.match(token_1.TokenType.LBRACKET)) {
                this.expect(token_1.TokenType.RBRACKET, 'Expected "]"');
                const elementType = isPrimitive
                    ? { kind: 'TypeAnnotation', typeKind: 'PrimitiveType', name: name }
                    : { kind: 'TypeAnnotation', typeKind: 'IdentifierType', name };
                return {
                    kind: 'TypeAnnotation',
                    typeKind: 'ArrayType',
                    elementType
                };
            }
            // Return primitive type
            if (isPrimitive) {
                return {
                    kind: 'TypeAnnotation',
                    typeKind: 'PrimitiveType',
                    name: name
                };
            }
            return {
                kind: 'TypeAnnotation',
                typeKind: 'IdentifierType',
                name
            };
        }
        throw new Error(`Expected type annotation at line ${this.current.line}`);
    }
    /**
     * Parse match expression: match value { pattern => expr, ... }
     */
    parseMatchExpression(line, column) {
        const subject = this.parseExpression();
        this.expect(token_1.TokenType.LBRACE, 'Expected "{" after match subject');
        const arms = [];
        while (!this.check(token_1.TokenType.RBRACE) && !this.check(token_1.TokenType.EOF)) {
            const pattern = this.parseMatchPattern();
            this.expect(token_1.TokenType.FAT_ARROW, 'Expected "=>" after match pattern');
            let body;
            if (this.check(token_1.TokenType.LBRACE)) {
                body = this.parseBlockStatement();
            }
            else {
                body = this.parseExpression();
            }
            arms.push({ pattern, body });
            // Optional comma between arms
            this.match(token_1.TokenType.COMMA);
        }
        this.expect(token_1.TokenType.RBRACE, 'Expected "}" after match arms');
        return {
            kind: 'Expression',
            exprKind: 'MatchExpression',
            subject,
            arms,
            line,
            column
        };
    }
    /**
     * Parse if expression: if condition { expr } else { expr }
     * If expressions always return a value and require both then and else branches.
     */
    parseIfExpression(line, column) {
        const condition = this.parseExpression();
        this.expect(token_1.TokenType.LBRACE, 'Expected "{" after if condition');
        const thenBranch = this.parseBlockOrExpression();
        this.expect(token_1.TokenType.RBRACE, 'Expected "}" after if then branch');
        this.expect(token_1.TokenType.ELSE, 'If expressions require an else branch');
        // Check for else if
        if (this.check(token_1.TokenType.IF)) {
            const elseIfLine = this.current.line;
            const elseIfColumn = this.current.column;
            this.advance();
            const elseBranch = this.parseIfExpression(elseIfLine, elseIfColumn);
            return {
                kind: 'Expression',
                exprKind: 'IfExpression',
                condition,
                thenBranch,
                elseBranch,
                line,
                column
            };
        }
        this.expect(token_1.TokenType.LBRACE, 'Expected "{" after else');
        const elseBranch = this.parseBlockOrExpression();
        this.expect(token_1.TokenType.RBRACE, 'Expected "}" after else branch');
        return {
            kind: 'Expression',
            exprKind: 'IfExpression',
            condition,
            thenBranch,
            elseBranch,
            line,
            column
        };
    }
    /**
     * Parse either a block of statements or a single expression (for if/match arms)
     * Returns the last expression value from a block, or the single expression.
     */
    parseBlockOrExpression() {
        const statements = [];
        // If the first token is not RBRACE, we have content
        while (!this.check(token_1.TokenType.RBRACE) && !this.check(token_1.TokenType.EOF)) {
            statements.push(this.parseStatement());
        }
        // If there's only one statement and it's an expression statement, return just the expression
        if (statements.length === 1 && statements[0].stmtKind === 'ExpressionStatement') {
            return statements[0].expression;
        }
        // Otherwise return as a block statement
        return {
            kind: 'Statement',
            stmtKind: 'BlockStatement',
            statements,
            line: statements[0]?.line || 0,
            column: statements[0]?.column || 0
        };
    }
    /**
     * Parse match pattern (handles OR patterns with |)
     */
    parseMatchPattern() {
        const patterns = [];
        patterns.push(this.parseSinglePattern());
        // Check for OR patterns: pattern1 | pattern2 | ...
        while (this.match(token_1.TokenType.BIT_OR)) {
            patterns.push(this.parseSinglePattern());
        }
        if (patterns.length === 1) {
            return patterns[0];
        }
        return { kind: 'Or', patterns };
    }
    /**
     * Parse a single match pattern (without OR)
     */
    parseSinglePattern() {
        // Wildcard pattern: _
        if (this.check(token_1.TokenType.IDENT) && this.current.value === '_') {
            this.advance();
            return { kind: 'Wildcard' };
        }
        // Literal patterns: numbers, strings, chars, bools
        if (this.check(token_1.TokenType.NUMBER) || this.check(token_1.TokenType.STRING) ||
            this.check(token_1.TokenType.CHAR) || this.check(token_1.TokenType.TRUE) ||
            this.check(token_1.TokenType.FALSE)) {
            const value = this.parsePrimaryExpression();
            return { kind: 'Literal', value };
        }
        // Identifier pattern (binds to a variable or enum variant)
        if (this.isIdentifierLike()) {
            const name = this.current.value;
            this.advance();
            // Check for enum variant: EnumName::Variant
            if (this.match(token_1.TokenType.COLON_COLON)) {
                const variant = this.expectIdentifier('Expected variant name').value;
                // Create a static method expression as the literal
                const value = {
                    kind: 'Expression',
                    exprKind: 'StaticMethodExpression',
                    typeName: name,
                    methodName: variant,
                    line: this.current.line,
                    column: this.current.column
                };
                return { kind: 'Literal', value };
            }
            return { kind: 'Identifier', name };
        }
        throw new Error(`Unexpected pattern at line ${this.current.line}, column ${this.current.column}`);
    }
    /**
     * Check if token is a binary operator
     */
    isBinaryOperator(type) {
        return [
            token_1.TokenType.PLUS, token_1.TokenType.MINUS, token_1.TokenType.STAR, token_1.TokenType.SLASH, token_1.TokenType.PERCENT,
            token_1.TokenType.POWER, token_1.TokenType.EQ, token_1.TokenType.NE, token_1.TokenType.LT, token_1.TokenType.GT,
            token_1.TokenType.LE, token_1.TokenType.GE, token_1.TokenType.AND, token_1.TokenType.OR,
            token_1.TokenType.BIT_AND, token_1.TokenType.BIT_OR, token_1.TokenType.BIT_XOR,
            token_1.TokenType.SHL, token_1.TokenType.SHR,
            token_1.TokenType.ASSIGN, token_1.TokenType.PLUS_ASSIGN, token_1.TokenType.MINUS_ASSIGN,
            token_1.TokenType.STAR_ASSIGN, token_1.TokenType.SLASH_ASSIGN, token_1.TokenType.PERCENT_ASSIGN
        ].includes(type);
    }
    /**
     * Get operator precedence
     */
    getOperatorPrecedence(type) {
        switch (type) {
            case token_1.TokenType.ASSIGN:
            case token_1.TokenType.PLUS_ASSIGN:
            case token_1.TokenType.MINUS_ASSIGN:
            case token_1.TokenType.STAR_ASSIGN:
            case token_1.TokenType.SLASH_ASSIGN:
            case token_1.TokenType.PERCENT_ASSIGN:
                return 1;
            case token_1.TokenType.OR:
                return 2;
            case token_1.TokenType.AND:
                return 3;
            case token_1.TokenType.BIT_OR:
                return 4;
            case token_1.TokenType.BIT_XOR:
                return 5;
            case token_1.TokenType.BIT_AND:
                return 6;
            case token_1.TokenType.EQ:
            case token_1.TokenType.NE:
                return 7;
            case token_1.TokenType.LT:
            case token_1.TokenType.GT:
            case token_1.TokenType.LE:
            case token_1.TokenType.GE:
                return 8;
            case token_1.TokenType.SHL:
            case token_1.TokenType.SHR:
                return 9;
            case token_1.TokenType.RANGE:
            case token_1.TokenType.RANGE_INC:
                return 10;
            case token_1.TokenType.PLUS:
            case token_1.TokenType.MINUS:
                return 11;
            case token_1.TokenType.STAR:
            case token_1.TokenType.SLASH:
            case token_1.TokenType.PERCENT:
                return 12;
            case token_1.TokenType.POWER:
                return 13;
            // Member access and call have highest precedence
            case token_1.TokenType.DOT:
            case token_1.TokenType.LPAREN:
            case token_1.TokenType.LBRACKET:
                return 15;
            default:
                return 0;
        }
    }
}
exports.Parser = Parser;
//# sourceMappingURL=parser.js.map