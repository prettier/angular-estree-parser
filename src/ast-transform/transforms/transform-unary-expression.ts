import {
  type PrefixNot,
  type TypeofExpression,
  type Unary,
  type VoidExpression,
} from '@angular/compiler';
import type * as babel from '@babel/types';

import { type NodeTransformer } from '../node-transformer.ts';

type VisitorPrefixNot = {
  node: PrefixNot;
  operator: '!';
};
type VisitorTypeofExpression = {
  node: TypeofExpression;
  operator: 'typeof';
};
type VisitorVoidExpression = {
  node: VoidExpression;
  operator: 'void';
};

const transformUnaryExpression =
  <
    Visitor extends
      VisitorPrefixNot | VisitorTypeofExpression | VisitorVoidExpression,
  >(
    operator: Visitor['operator'],
  ) =>
  (
    node: Visitor['node'],
    transformer: NodeTransformer,
  ): babel.UnaryExpression => ({
    type: 'UnaryExpression',
    prefix: true,
    operator,
    argument: transformer.transformChild<babel.Expression>(node.expression),
  });

export const visitPrefixNot = transformUnaryExpression<VisitorPrefixNot>('!');
export const visitTypeofExpression =
  transformUnaryExpression<VisitorTypeofExpression>('typeof');
export const visitVoidExpression =
  transformUnaryExpression<VisitorVoidExpression>('void');
export const visitUnary = (
  node: Unary,
  transformer: NodeTransformer,
): babel.UnaryExpression | babel.UpdateExpression => {
  const { operator, expr: expression } = node;

  if (operator === '++' || operator === '--') {
    return {
      type: 'UpdateExpression',
      prefix: node.isPrefix,
      operator,
      argument:
        transformer.transformChild<babel.UpdateExpression['argument']>(
          expression,
        ),
    };
  }

  return {
    type: 'UnaryExpression',
    prefix: true,
    operator,
    argument:
      transformer.transformChild<babel.UnaryExpression['argument']>(expression),
  };
};
