import type * as babel from '@babel/types';

import { type NGBaseNode } from '../ast-transform/node-types.ts';

export interface NGDeferredBlockParameters extends NGBaseNode {
  type: 'NGDeferredBlockParameters';
  triggers: NGTrigger[];
  prefetchTriggers: NGTrigger[];
  hydrateTriggers: NGTrigger[];
}

export interface NGBoundDeferredTrigger extends NGBaseNode {
  value: babel.Expression;
  type: 'NGBoundDeferredTrigger';
}
export interface NGIdleDeferredTrigger extends NGBaseNode {
  type: 'NGIdleDeferredTrigger';
  timeout: number | null;
}
export interface NGImmediateDeferredTrigger extends NGBaseNode {
  type: 'NGImmediateDeferredTrigger';
}
export interface NGHoverDeferredTrigger extends NGBaseNode {
  type: 'NGHoverDeferredTrigger';
  reference: string | null;
}
export interface NGTimerDeferredTrigger extends NGBaseNode {
  type: 'NGTimerDeferredTrigger';
  delay: number;
}
export interface NGInteractionDeferredTrigger extends NGBaseNode {
  type: 'NGInteractionDeferredTrigger';
  reference: string | null;
}
export interface NGViewportDeferredTrigger extends NGBaseNode {
  type: 'NGViewportDeferredTrigger';
  reference: string | null;
  options: babel.ObjectExpression | null;
}
export interface NGNeverDeferredTrigger extends NGBaseNode {
  type: 'NGNeverDeferredTrigger';
}

export type NGTrigger =
  | NGBoundDeferredTrigger
  | NGIdleDeferredTrigger
  | NGImmediateDeferredTrigger
  | NGHoverDeferredTrigger
  | NGTimerDeferredTrigger
  | NGInteractionDeferredTrigger
  | NGViewportDeferredTrigger
  | NGNeverDeferredTrigger;

export type NGDeferredBlockNode = NGDeferredBlockParameters | NGTrigger;
