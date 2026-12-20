import { visitorKeys as nodeVisitorKeys } from './ast-transform/visitor-keys.ts';
import { visitorKeys as microsyntaxNodeVisitorKeys } from './microsyntax/visitor-keys.ts';

export const visitorKeys = {
  NGDeferredParameter: ['triggers'],
  NGErrorParameter: ['expression'],
  NGWhenTrigger: ['expression'],
  NGViewportTrigger: ['options'],
  NGIdleTrigger: [],
  NGTimerTrigger: [],
  NGImmediateTrigger: [],
  NGNeverTrigger: [],
  NGInteractionTrigger: [],
  NGHoverTrigger: [],
  ...nodeVisitorKeys,
  ...microsyntaxNodeVisitorKeys,
};
