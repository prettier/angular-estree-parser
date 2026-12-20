import type * as babel from '@babel/types';

import { type NGBaseNode } from '../ast-transform/node-types.ts';

export interface NGDeferredBlockParameters extends NGBaseNode {
  type: 'NGDeferredBlockParameters';
  triggers: NGDeferredBlockTriggers;
  prefetchTriggers: NGDeferredBlockTriggers;
  hydrateTriggers: NGDeferredBlockTriggers;
}

export interface NGDeferredBlockTriggers {
  when?: NGBoundDeferredTrigger;
  idle?: NGIdleDeferredTrigger;
  immediate?: NGImmediateDeferredTrigger;
  hover?: NGHoverDeferredTrigger;
  timer?: NGTimerDeferredTrigger;
  interaction?: NGInteractionDeferredTrigger;
  viewport?: NGViewportDeferredTrigger;
  never?: NGNeverDeferredTrigger;
}

export interface NGBoundDeferredTrigger extends NGBaseNode {
  value: babel.Expression;
  type: 'NGBoundDeferredTrigger';
}
export interface NGIdleDeferredTrigger extends NGBaseNode {
  type: 'NGIdleDeferredTrigger';
}
export interface NGImmediateDeferredTrigger extends NGBaseNode {
  type: 'NGImmediateDeferredTrigger';
}
export interface NGHoverDeferredTrigger extends NGBaseNode {
  type: 'NGHoverDeferredTrigger';
}
export interface NGTimerDeferredTrigger extends NGBaseNode {
  type: 'NGTimerDeferredTrigger';
}
export interface NGInteractionDeferredTrigger extends NGBaseNode {
  type: 'NGInteractionDeferredTrigger';
}
export interface NGViewportDeferredTrigger extends NGBaseNode {
  type: 'NGViewportDeferredTrigger';
  options: babel.ObjectExpression | null;
}
export interface NGNeverDeferredTrigger extends NGBaseNode {
  type: 'NGNeverDeferredTrigger';
}

export type NGDeferredBlockNode =
  | NGDeferredBlockParameters
  | NGBoundDeferredTrigger
  | NGIdleDeferredTrigger
  | NGImmediateDeferredTrigger
  | NGHoverDeferredTrigger
  | NGTimerDeferredTrigger
  | NGInteractionDeferredTrigger
  | NGViewportDeferredTrigger
  | NGNeverDeferredTrigger;
