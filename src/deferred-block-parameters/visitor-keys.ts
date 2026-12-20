import type { NGDeferredBlockNode } from './node-types.ts';

export type VisitorKeys<T extends NGDeferredBlockNode> = {
  [P in T as P['type']]: (keyof P)[];
};

export const visitorKeys: VisitorKeys<NGDeferredBlockNode> = {
  NGDeferredBlockParameters: [
    'triggers',
    'prefetchTriggers',
    'hydrateTriggers',
  ],
  NGBoundDeferredTrigger: ['value'],
  NGIdleDeferredTrigger: [],
  NGImmediateDeferredTrigger: [],
  NGHoverDeferredTrigger: [],
  NGTimerDeferredTrigger: [],
  NGInteractionDeferredTrigger: [],
  NGViewportDeferredTrigger: ['options'],
  NGNeverDeferredTrigger: [],
};
