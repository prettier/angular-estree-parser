import { type AstVisitor } from '@angular/compiler';

import { visitLiteralArray } from './transforms/transform-array-expression.js';
import { visitArrowFunction } from './transforms/transform-arrow-function-expression.js';
import { visitASTWithSource } from './transforms/transform-ast-with-source.js';
import { visitBinary } from './transforms/transform-binary-expression.js';
import {
  visitCall,
  visitSafeCall,
} from './transforms/transform-call-expression.js';
import { visitChain } from './transforms/transform-chained-expression.js';
import { visitConditional } from './transforms/transform-conditional-expression.js';
import { visitEmptyExpr } from './transforms/transform-empty-expression.js';
import { visitInterpolation } from './transforms/transform-interpolation.js';
import {
  visitLiteralPrimitive,
  visitRegularExpressionLiteral,
} from './transforms/transform-literal.js';
import {
  visitKeyedRead,
  visitPropertyRead,
  visitSafeKeyedRead,
  visitSafePropertyRead,
} from './transforms/transform-member-expression.js';
import { visitNonNullAssert } from './transforms/transform-non-null-expression.js';
import { visitLiteralMap } from './transforms/transform-object-expression.js';
import { visitParenthesizedExpression } from './transforms/transform-parenthesized-expression.js';
import { visitPipe } from './transforms/transform-pipe-expression.js';
import { visitSpreadElement } from './transforms/transform-spread-element.js';
import {
  visitTaggedTemplateLiteral,
  visitTemplateLiteral,
  visitTemplateLiteralElement,
} from './transforms/transform-template-literal.js';
import { visitThisReceiver } from './transforms/transform-this-expression.js';
import {
  visitPrefixNot,
  visitTypeofExpression,
  visitUnary,
  visitVoidExpression,
} from './transforms/transform-unary-expression.js';
import { visitImplicitReceiver } from './transforms/transform-unexpected-node.js';

type TransformVisitors = Required<Omit<AstVisitor, 'visit'>>;

export const transformVisitors: TransformVisitors = {
  visitASTWithSource,
  visitArrowFunction,
  visitBinary,
  visitCall,
  visitChain,
  visitConditional,
  visitEmptyExpr,
  visitImplicitReceiver,
  visitInterpolation,
  visitKeyedRead,
  visitLiteralArray,
  visitLiteralMap,
  visitLiteralPrimitive,
  visitNonNullAssert,
  visitParenthesizedExpression,
  visitPipe,
  visitPrefixNot,
  visitPropertyRead,
  visitRegularExpressionLiteral,
  visitSafeCall,
  visitSafeKeyedRead,
  visitSafePropertyRead,
  visitSpreadElement,
  visitTaggedTemplateLiteral,
  visitTemplateLiteral,
  visitTemplateLiteralElement,
  visitThisReceiver,
  visitTypeofExpression,
  visitUnary,
  visitVoidExpression,
};
