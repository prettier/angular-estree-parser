import type {
  TmplAstBoundDeferredTrigger,
  TmplAstDeferredBlockTriggers,
  TmplAstDeferredTrigger,
  TmplAstHoverDeferredTrigger,
  TmplAstIdleDeferredTrigger,
  TmplAstImmediateDeferredTrigger,
  TmplAstInteractionDeferredTrigger,
  TmplAstNeverDeferredTrigger,
  TmplAstTimerDeferredTrigger,
  TmplAstViewportDeferredTrigger,
} from '@angular/compiler';
import type * as babel from '@babel/types';

import { transformAstNode } from '../ast-transform/index.ts';
import { type Source } from '../source.ts';
import type {
  NGBoundDeferredTrigger,
  NGHoverDeferredTrigger,
  NGIdleDeferredTrigger,
  NGImmediateDeferredTrigger,
  NGInteractionDeferredTrigger,
  NGNeverDeferredTrigger,
  NGTimerDeferredTrigger,
  NGTrigger,
  NGViewportDeferredTrigger,
} from './node-types.ts';

function transformDeferredBlockTriggers(
  raw: TmplAstDeferredBlockTriggers,
  source: Source,
) {
  const triggers: NGTrigger[] = [];

  if (raw.when) {
    triggers.push(transformBoundDeferredTrigger(raw.when, source));
  }
  if (raw.idle) {
    triggers.push(transformIdleDeferredTrigger(raw.idle, source));
  }
  if (raw.immediate) {
    triggers.push(transformImmediateDeferredTrigger(raw.immediate, source));
  }
  if (raw.hover) {
    triggers.push(transformHoverDeferredTrigger(raw.hover, source));
  }
  if (raw.timer) {
    triggers.push(transformTimerDeferredTrigger(raw.timer, source));
  }
  if (raw.interaction) {
    triggers.push(transformInteractionDeferredTrigger(raw.interaction, source));
  }

  if (raw.viewport) {
    triggers.push(transformViewportDeferredTrigger(raw.viewport, source));
  }
  if (raw.never) {
    triggers.push(transformNeverDeferredTrigger(raw.never, source));
  }

  return triggers;
}

const getRange = (trigger: TmplAstDeferredTrigger): [number, number] => [
  trigger.sourceSpan.start.offset,
  trigger.sourceSpan.end.offset,
];

function transformBoundDeferredTrigger(
  trigger: TmplAstBoundDeferredTrigger,
  source: Source,
) {
  return source.createNode<NGBoundDeferredTrigger>({
    type: 'NGBoundDeferredTrigger',
    value: transformAstNode(trigger.value, source) as babel.Expression,
    range: getRange(trigger),
  });
}
function transformIdleDeferredTrigger(
  trigger: TmplAstIdleDeferredTrigger,
  source: Source,
) {
  return source.createNode<NGIdleDeferredTrigger>({
    type: 'NGIdleDeferredTrigger',
    timeout: trigger.timeout,
    range: getRange(trigger),
  });
}
function transformImmediateDeferredTrigger(
  trigger: TmplAstImmediateDeferredTrigger,
  source: Source,
) {
  return source.createNode<NGImmediateDeferredTrigger>({
    type: 'NGImmediateDeferredTrigger',
    range: getRange(trigger),
  });
}
function transformHoverDeferredTrigger(
  trigger: TmplAstHoverDeferredTrigger,
  source: Source,
) {
  return source.createNode<NGHoverDeferredTrigger>({
    type: 'NGHoverDeferredTrigger',
    reference: trigger.reference,
    range: getRange(trigger),
  });
}
function transformTimerDeferredTrigger(
  trigger: TmplAstTimerDeferredTrigger,
  source: Source,
) {
  return source.createNode<NGTimerDeferredTrigger>({
    type: 'NGTimerDeferredTrigger',
    delay: trigger.delay,
    range: getRange(trigger),
  });
}
function transformInteractionDeferredTrigger(
  trigger: TmplAstInteractionDeferredTrigger,
  source: Source,
) {
  return source.createNode<NGInteractionDeferredTrigger>({
    type: 'NGInteractionDeferredTrigger',
    reference: trigger.reference,
    range: getRange(trigger),
  });
}
function transformViewportDeferredTrigger(
  trigger: TmplAstViewportDeferredTrigger,
  source: Source,
) {
  const options = trigger.options
    ? (transformAstNode(trigger.options, source) as babel.ObjectExpression)
    : null;

  return source.createNode<NGViewportDeferredTrigger>({
    type: 'NGViewportDeferredTrigger',
    reference: trigger.reference,
    options,
    range: getRange(trigger),
  });
}

function transformNeverDeferredTrigger(
  trigger: TmplAstNeverDeferredTrigger,
  source: Source,
) {
  return source.createNode<NGNeverDeferredTrigger>({
    type: 'NGNeverDeferredTrigger',
    range: getRange(trigger),
  });
}

export { transformDeferredBlockTriggers };
