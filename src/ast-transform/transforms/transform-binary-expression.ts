import { Binary } from '@angular/compiler';
import type * as babel from '@babel/types';

import { type NodeTransformer } from '../node-transformer.ts';

const isLogicalOperator = (
  operator: Binary['operation'],
): operator is babel.LogicalExpression['operator'] =>
  operator === '&&' || operator === '||' || operator === '??';
const getType = (operator: Binary['operation']) =>
  Binary.isAssignmentOperation(operator)
    ? 'AssignmentExpression'
    : isLogicalOperator(operator)
      ? 'LogicalExpression'
      : 'BinaryExpression';

export const visitBinary = (
  node: Binary,
  transformer: NodeTransformer,
):
  | babel.LogicalExpression
  | babel.AssignmentExpression
  | babel.BinaryExpression =>
  // @ts-expect-error -- Safe
  ({
    type: getType(node.operation),
    operator: node.operation,
    left: transformer.transformChild(node.left),
    right: transformer.transformChild(node.right),
  });
