import type {
  TmplAstBoundDeferredTrigger,
  TmplAstDeferredBlockTriggers,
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
  NGDeferredBlockTriggers,
  NGHoverDeferredTrigger,
  NGIdleDeferredTrigger,
  NGImmediateDeferredTrigger,
  NGInteractionDeferredTrigger,
  NGNeverDeferredTrigger,
  NGTimerDeferredTrigger,
  NGViewportDeferredTrigger,
} from './node-types.ts';

function transformDeferredBlockTriggers(
  triggers: TmplAstDeferredBlockTriggers,
  source: Source,
) {
  const node: NGDeferredBlockTriggers = {};

  if (triggers.when) {
    node.when = transformBoundDeferredTrigger(triggers.when, source);
  }
  if (triggers.idle) {
    node.idle = transformIdleDeferredTrigger(triggers.idle, source);
  }
  if (triggers.immediate) {
    node.immediate = transformImmediateDeferredTrigger(
      triggers.immediate,
      source,
    );
  }
  if (triggers.hover) {
    node.hover = transformHoverDeferredTrigger(triggers.hover, source);
  }
  if (triggers.timer) {
    node.timer = transformTimerDeferredTrigger(triggers.timer, source);
  }
  if (triggers.interaction) {
    node.interaction = transformInteractionDeferredTrigger(
      triggers.interaction,
      source,
    );
  }

  if (triggers.viewport) {
    node.viewport = transformViewportDeferredTrigger(triggers.viewport, source);
  }
  if (triggers.never) {
    node.never = transformNeverDeferredTrigger(triggers.never, source);
  }

  return node;
}

function transformBoundDeferredTrigger(
  trigger: TmplAstBoundDeferredTrigger,
  source: Source,
) {
  return source.createNode<NGBoundDeferredTrigger>({
    type: 'NGBoundDeferredTrigger',
    value: transformAstNode(trigger.value, source.text) as babel.Expression,
    range: [trigger.sourceSpan.start.offset, trigger.sourceSpan.end.offset],
  });
}
function transformIdleDeferredTrigger(
  trigger: TmplAstIdleDeferredTrigger,
  source: Source,
) {
  return source.createNode<NGIdleDeferredTrigger>({
    type: 'NGIdleDeferredTrigger',
    range: [trigger.sourceSpan.start.offset, trigger.sourceSpan.end.offset],
  });
}
function transformImmediateDeferredTrigger(
  trigger: TmplAstImmediateDeferredTrigger,
  source: Source,
) {
  return source.createNode<NGImmediateDeferredTrigger>({
    type: 'NGImmediateDeferredTrigger',
    range: [trigger.sourceSpan.start.offset, trigger.sourceSpan.end.offset],
  });
}
function transformHoverDeferredTrigger(
  trigger: TmplAstHoverDeferredTrigger,
  source: Source,
) {
  return source.createNode<NGHoverDeferredTrigger>({
    type: 'NGHoverDeferredTrigger',
    range: [trigger.sourceSpan.start.offset, trigger.sourceSpan.end.offset],
  });
}
function transformTimerDeferredTrigger(
  trigger: TmplAstTimerDeferredTrigger,
  source: Source,
) {
  return source.createNode<NGTimerDeferredTrigger>({
    type: 'NGTimerDeferredTrigger',
    range: [trigger.sourceSpan.start.offset, trigger.sourceSpan.end.offset],
  });
}
function transformInteractionDeferredTrigger(
  trigger: TmplAstInteractionDeferredTrigger,
  source: Source,
) {
  return source.createNode<NGInteractionDeferredTrigger>({
    type: 'NGInteractionDeferredTrigger',
    range: [trigger.sourceSpan.start.offset, trigger.sourceSpan.end.offset],
  });
}
function transformViewportDeferredTrigger(
  trigger: TmplAstViewportDeferredTrigger,
  source: Source,
) {
  const options = trigger.options
    ? (transformAstNode(trigger.options, source.text) as babel.ObjectExpression)
    : null;

  return source.createNode<NGViewportDeferredTrigger>({
    type: 'NGViewportDeferredTrigger',
    options,
    range: [trigger.sourceSpan.start.offset, trigger.sourceSpan.end.offset],
  });
}

function transformNeverDeferredTrigger(
  trigger: TmplAstNeverDeferredTrigger,
  source: Source,
) {
  return source.createNode<NGNeverDeferredTrigger>({
    type: 'NGNeverDeferredTrigger',
    range: [trigger.sourceSpan.start.offset, trigger.sourceSpan.end.offset],
  });
}

export { transformDeferredBlockTriggers };
