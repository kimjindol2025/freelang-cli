/**
 * Base interface for all AST nodes
 */
export interface ASTNode {
    kind: string;
    line: number;
    column: number;
}
export type Expression = NumberLiteral | StringLiteral | CharLiteral | BooleanLiteral | NullLiteral | UnitLiteral | Identifier | BinaryExpression | UnaryExpression | CallExpression | MemberExpression | StaticMethodExpression | ArrayLiteral | ObjectLiteral | TupleLiteral | RangeExpression | LambdaExpression | MatchExpression | IfExpression;
export type Statement = LetStatement | ExpressionStatement | BlockStatement | IfStatement | WhileStatement | ForStatement | LoopStatement | BreakStatement | ContinueStatement | ReturnStatement | FunctionDeclaration | StructDeclaration | EnumDeclaration | TypeDeclaration | ImportStatement | ExportStatement | ImplDeclaration;
export type TypeAnnotation = PrimitiveType | ArrayType | FunctionType | IdentifierType | TupleType | GenericTypeAnnotation;
/**
 * Number literal: 42, 3.14, 1e10
 */
export interface NumberLiteral extends ASTNode {
    kind: 'Expression';
    exprKind: 'NumberLiteral';
    value: number;
    raw: string;
}
/**
 * String literal: "hello"
 */
export interface StringLiteral extends ASTNode {
    kind: 'Expression';
    exprKind: 'StringLiteral';
    value: string;
}
/**
 * Char literal: 'a', '\n'
 */
export interface CharLiteral extends ASTNode {
    kind: 'Expression';
    exprKind: 'CharLiteral';
    value: string;
}
/**
 * Boolean literal: true, false
 */
export interface BooleanLiteral extends ASTNode {
    kind: 'Expression';
    exprKind: 'BooleanLiteral';
    value: boolean;
}
/**
 * Null literal: null
 */
export interface NullLiteral extends ASTNode {
    kind: 'Expression';
    exprKind: 'NullLiteral';
}
/**
 * Unit literal: ()
 */
export interface UnitLiteral extends ASTNode {
    kind: 'Expression';
    exprKind: 'UnitLiteral';
}
/**
 * Identifier: variable names, function names, etc.
 */
export interface Identifier extends ASTNode {
    kind: 'Expression';
    exprKind: 'Identifier';
    name: string;
}
/**
 * Binary expression: a + b, x * y, etc.
 */
export interface BinaryExpression extends ASTNode {
    kind: 'Expression';
    exprKind: 'BinaryExpression';
    operator: string;
    left: Expression;
    right: Expression;
}
/**
 * Unary expression: -x, !flag, etc.
 */
export interface UnaryExpression extends ASTNode {
    kind: 'Expression';
    exprKind: 'UnaryExpression';
    operator: string;
    operand: Expression;
}
/**
 * Call expression: foo(), bar(1, 2, 3)
 */
export interface CallExpression extends ASTNode {
    kind: 'Expression';
    exprKind: 'CallExpression';
    callee: Expression;
    args: Expression[];
}
/**
 * Member expression: obj.field, arr[0]
 */
export interface MemberExpression extends ASTNode {
    kind: 'Expression';
    exprKind: 'MemberExpression';
    object: Expression;
    property: Expression;
    computed: boolean;
}
/**
 * Static method access: Type::method
 */
export interface StaticMethodExpression extends ASTNode {
    kind: 'Expression';
    exprKind: 'StaticMethodExpression';
    typeName: string;
    methodName: string;
}
/**
 * Array literal: [1, 2, 3]
 */
export interface ArrayLiteral extends ASTNode {
    kind: 'Expression';
    exprKind: 'ArrayLiteral';
    elements: Expression[];
}
/**
 * Tuple literal: (expr1, expr2, ...)
 */
export interface TupleLiteral extends ASTNode {
    kind: 'Expression';
    exprKind: 'TupleLiteral';
    elements: Expression[];
}
/**
 * Object literal: { x: 1, y: 2 } or StructName { x: 1, y: 2 }
 */
export interface ObjectLiteral extends ASTNode {
    kind: 'Expression';
    exprKind: 'ObjectLiteral';
    structName?: string;
    properties: ObjectProperty[];
}
export interface ObjectProperty {
    key: string;
    value: Expression;
}
/**
 * Range expression: 0..10, 0..=10
 */
export interface RangeExpression extends ASTNode {
    kind: 'Expression';
    exprKind: 'RangeExpression';
    start: Expression;
    end: Expression;
    inclusive: boolean;
}
/**
 * Lambda/Arrow function: (x) => x + 1
 */
export interface LambdaExpression extends ASTNode {
    kind: 'Expression';
    exprKind: 'LambdaExpression';
    params: Parameter[];
    returnType?: TypeAnnotation;
    body: Expression | BlockStatement;
}
/**
 * Match expression: match value { pattern => expr, ... }
 */
export interface MatchExpression extends ASTNode {
    kind: 'Expression';
    exprKind: 'MatchExpression';
    subject: Expression;
    arms: MatchArm[];
}
export interface MatchArm {
    pattern: MatchPattern;
    body: Expression | BlockStatement;
}
export type MatchPattern = {
    kind: 'Literal';
    value: Expression;
} | {
    kind: 'Identifier';
    name: string;
} | {
    kind: 'Wildcard';
} | {
    kind: 'Or';
    patterns: MatchPattern[];
};
/**
 * If expression: if condition { then_expr } else { else_expr }
 * Unlike if statements, if expressions return a value.
 */
export interface IfExpression extends ASTNode {
    kind: 'Expression';
    exprKind: 'IfExpression';
    condition: Expression;
    thenBranch: Expression | BlockStatement;
    elseBranch: Expression | BlockStatement;
}
/**
 * Variable declaration: let x = 42;
 */
export interface LetStatement extends ASTNode {
    kind: 'Statement';
    stmtKind: 'LetStatement';
    name: string;
    typeAnnotation?: TypeAnnotation;
    initializer?: Expression;
    mutable: boolean;
}
/**
 * Expression statement: foo(); x + 1;
 */
export interface ExpressionStatement extends ASTNode {
    kind: 'Statement';
    stmtKind: 'ExpressionStatement';
    expression: Expression;
}
/**
 * Block statement: { ... }
 */
export interface BlockStatement extends ASTNode {
    kind: 'Statement';
    stmtKind: 'BlockStatement';
    statements: Statement[];
}
/**
 * If statement: if (cond) { ... } else { ... }
 */
export interface IfStatement extends ASTNode {
    kind: 'Statement';
    stmtKind: 'IfStatement';
    condition: Expression;
    thenBranch: Statement;
    elseBranch?: Statement;
}
/**
 * While loop: while (cond) { ... }
 */
export interface WhileStatement extends ASTNode {
    kind: 'Statement';
    stmtKind: 'WhileStatement';
    condition: Expression;
    body: Statement;
}
/**
 * For loop: for i in 0..10 { ... }
 */
export interface ForStatement extends ASTNode {
    kind: 'Statement';
    stmtKind: 'ForStatement';
    variable: string;
    iterable: Expression;
    body: Statement;
}
/**
 * Loop: loop { ... }
 */
export interface LoopStatement extends ASTNode {
    kind: 'Statement';
    stmtKind: 'LoopStatement';
    body: Statement;
}
/**
 * Break statement: break;
 */
export interface BreakStatement extends ASTNode {
    kind: 'Statement';
    stmtKind: 'BreakStatement';
}
/**
 * Continue statement: continue;
 */
export interface ContinueStatement extends ASTNode {
    kind: 'Statement';
    stmtKind: 'ContinueStatement';
}
/**
 * Return statement: return expr;
 */
export interface ReturnStatement extends ASTNode {
    kind: 'Statement';
    stmtKind: 'ReturnStatement';
    value?: Expression;
}
/**
 * Function declaration: fn foo(x: number) -> number { ... }
 */
export interface FunctionDeclaration extends ASTNode {
    kind: 'Statement';
    stmtKind: 'FunctionDeclaration';
    name: string;
    params: Parameter[];
    returnType?: TypeAnnotation;
    body: BlockStatement;
    isAsync: boolean;
    isPublic: boolean;
}
/**
 * Struct declaration: struct Point { x: number, y: number }
 */
export interface StructDeclaration extends ASTNode {
    kind: 'Statement';
    stmtKind: 'StructDeclaration';
    name: string;
    fields: StructField[];
    isPublic: boolean;
}
export interface StructField {
    name: string;
    type: TypeAnnotation;
    isPublic: boolean;
}
/**
 * Enum declaration: enum Color { Red, Green, Blue }
 */
export interface EnumDeclaration extends ASTNode {
    kind: 'Statement';
    stmtKind: 'EnumDeclaration';
    name: string;
    variants: EnumVariant[];
    isPublic: boolean;
}
export interface EnumVariant {
    name: string;
    value?: Expression;
}
/**
 * Type alias: type Point = { x: number, y: number }
 */
export interface TypeDeclaration extends ASTNode {
    kind: 'Statement';
    stmtKind: 'TypeDeclaration';
    name: string;
    type: TypeAnnotation;
    isPublic: boolean;
}
/**
 * Import statement: import { foo } from "bar"
 */
export interface ImportStatement extends ASTNode {
    kind: 'Statement';
    stmtKind: 'ImportStatement';
    imports: ImportSpecifier[];
    module: string;
}
export interface ImportSpecifier {
    name: string;
    alias?: string;
}
/**
 * Export statement: export fn foo() { ... }
 */
export interface ExportStatement extends ASTNode {
    kind: 'Statement';
    stmtKind: 'ExportStatement';
    declaration: Statement;
}
/**
 * Impl declaration: impl Point { fn method(&self) { ... } }
 */
export interface ImplDeclaration extends ASTNode {
    kind: 'Statement';
    stmtKind: 'ImplDeclaration';
    structName: string;
    methods: MethodDeclaration[];
}
/**
 * Method declaration within impl block
 */
export interface MethodDeclaration {
    name: string;
    params: Parameter[];
    returnType?: TypeAnnotation;
    body: BlockStatement;
    hasSelf: boolean;
    selfMutable: boolean;
    isPublic: boolean;
    line: number;
    column: number;
}
export interface PrimitiveType {
    kind: 'TypeAnnotation';
    typeKind: 'PrimitiveType';
    name: 'number' | 'string' | 'bool' | 'void' | 'char';
}
export interface ArrayType {
    kind: 'TypeAnnotation';
    typeKind: 'ArrayType';
    elementType: TypeAnnotation;
}
export interface FunctionType {
    kind: 'TypeAnnotation';
    typeKind: 'FunctionType';
    paramTypes: TypeAnnotation[];
    returnType: TypeAnnotation;
}
export interface IdentifierType {
    kind: 'TypeAnnotation';
    typeKind: 'IdentifierType';
    name: string;
}
/**
 * Tuple type: (T1, T2, T3)
 */
export interface TupleType {
    kind: 'TypeAnnotation';
    typeKind: 'TupleType';
    elementTypes: TypeAnnotation[];
}
/**
 * Generic type annotation: Option<T>, Result<T, E>, etc.
 */
export interface GenericTypeAnnotation {
    kind: 'TypeAnnotation';
    typeKind: 'GenericType';
    name: string;
    typeArgs: TypeAnnotation[];
}
export interface Parameter {
    name: string;
    type?: TypeAnnotation;
    mutable: boolean;
}
/**
 * Program: root node of the AST
 */
export interface Program extends ASTNode {
    kind: 'Program';
    statements: Statement[];
}
//# sourceMappingURL=ast.d.ts.map