import { type Conditional } from '@angular/compiler';
import type * as babel from '@babel/types';

import { type NodeTransformer } from '../node-transformer.ts';

export const visitConditional = (
  node: Conditional,
  transformer: NodeTransformer,
): babel.ConditionalExpression => ({
  type: 'ConditionalExpression',
  test: transformer.transformChild<babel.ConditionalExpression['test']>(
    node.condition,
  ),
  consequent: transformer.transformChild<
    babel.ConditionalExpression['consequent']
  >(node.trueExp),
  alternate: transformer.transformChild<
    babel.ConditionalExpression['alternate']
  >(node.falseExp),
});
