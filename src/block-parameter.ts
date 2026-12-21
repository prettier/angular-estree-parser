import {
  type AST,
  ASTWithSource,
  parseTemplate,
  TmplAstBoundaryBlock,
  TmplAstBoundDeferredTrigger,
  TmplAstDeferredBlock,
  type TmplAstDeferredTrigger,
  TmplAstHoverDeferredTrigger,
  TmplAstIdleDeferredTrigger,
  TmplAstImmediateDeferredTrigger,
  TmplAstInteractionDeferredTrigger,
  TmplAstNeverDeferredTrigger,
  TmplAstTimerDeferredTrigger,
  TmplAstViewportDeferredTrigger,
} from '@angular/compiler';
import type { ObjectExpression } from '@babel/types';

import { transformAstNode } from './ast-transform/index.ts';
import type { CommentLine, LocationInformation, NGNode } from './types.ts';
import { sourceSpanToLocationInformation as location } from './utilities.ts';

type Phase = 'main' | 'prefetch' | 'hydrate';

export type NGDeferredTrigger = LocationInformation & { phase: Phase } & (
    | { type: 'NGIdleTrigger'; timeout: number | null }
    | { type: 'NGTimerTrigger'; delay: number }
    | { type: 'NGImmediateTrigger' }
    | { type: 'NGNeverTrigger' }
    | { type: 'NGHoverTrigger'; reference: string | null }
    | { type: 'NGInteractionTrigger'; reference: string | null }
    | {
        type: 'NGViewportTrigger';
        reference: string | null;
        options: ObjectExpression | null;
      }
    | { type: 'NGWhenTrigger'; expression: NGNode }
  );

export type NGBlockParameters = LocationInformation & {
  comments: CommentLine[];
} & (
    | {
        type: 'NGDeferredParameters';
        triggers: NGDeferredTrigger[];
      }
    | { type: 'NGErrorParameters'; expression: NGNode }
  );

// Angular reports absolute template offsets. Transform with the original
// coordinates so literal raw values are read correctly, then rebase the ESTree.
function transformExpression(ast: AST, text: string, offset: number) {
  const expression = transformAstNode(ast, ' '.repeat(offset) + text);
  function rebase(node: LocationInformation) {
    node.start -= offset;
    node.end -= offset;
    node.range = [node.start, node.end];
    for (const value of Object.values(node)) {
      if (Array.isArray(value)) {
        for (const child of value) {
          if (child?.range) rebase(child);
        }
      } else if (value?.range) {
        rebase(value);
      }
    }
  }
  rebase(expression as LocationInformation);
  return expression;
}

const deferPrefix = '@defer (';
const errorPrefix = '@boundary {} @error (';

function transformTrigger(
  trigger: TmplAstDeferredTrigger,
  phase: Phase,
  text: string,
): NGDeferredTrigger | undefined {
  const name = trigger.nameSpan ?? trigger.whenOrOnSourceSpan;
  if (!name) return;
  const start = name.start.offset - deferPrefix.length;
  const end = trigger.sourceSpan.end.offset - deferPrefix.length;
  if (start < 0 || start >= end || end > text.length) return;
  const span = { ...location({ start, end }), phase };
  if (trigger instanceof TmplAstIdleDeferredTrigger) {
    return { type: 'NGIdleTrigger', ...span, timeout: trigger.timeout };
  }
  if (trigger instanceof TmplAstTimerDeferredTrigger) {
    return { type: 'NGTimerTrigger', ...span, delay: trigger.delay };
  }
  if (trigger instanceof TmplAstImmediateDeferredTrigger) {
    return { type: 'NGImmediateTrigger', ...span };
  }
  if (trigger instanceof TmplAstNeverDeferredTrigger) {
    return { type: 'NGNeverTrigger', ...span };
  }
  if (trigger instanceof TmplAstHoverDeferredTrigger) {
    return { type: 'NGHoverTrigger', ...span, reference: trigger.reference };
  }
  if (trigger instanceof TmplAstInteractionDeferredTrigger) {
    return {
      type: 'NGInteractionTrigger',
      ...span,
      reference: trigger.reference,
    };
  }
  if (trigger instanceof TmplAstBoundDeferredTrigger) {
    const ast =
      trigger.value instanceof ASTWithSource
        ? trigger.value.ast
        : trigger.value;
    if (text.slice(ast.sourceSpan.end - deferPrefix.length, end).trim()) return;
    return {
      type: 'NGWhenTrigger',
      ...span,
      expression: transformExpression(ast, text, deferPrefix.length),
    };
  }
  if (trigger instanceof TmplAstViewportDeferredTrigger) {
    const { reference, options } = trigger;
    if (!options)
      return { type: 'NGViewportTrigger', ...span, reference, options: null };

    // https://github.com/angular/angular/issues/72619
    // For non-leading triggers Angular can count the preceding triggers
    // twice. Anchor the compiler's LiteralMap at its opening brace.
    const from = text.indexOf('{', start);
    const to = from + options.sourceSpan.end - options.sourceSpan.start;
    if (from < start || to > end || text[to - 1] !== '}') return;
    const object = transformExpression(
      options,
      text,
      options.sourceSpan.start - from,
    );
    if (object.type !== 'ObjectExpression') return;
    return { type: 'NGViewportTrigger', ...span, reference, options: object };
  }
}

function parseDeferredParameters(text: string): NGBlockParameters | undefined {
  // A placeholder is required for triggers without an explicit reference.
  const { nodes, errors } = parseTemplate(
    deferPrefix + text + ') {} @placeholder {<div></div>}',
    '',
  );
  const [block] = nodes;
  if (
    errors ||
    nodes.length !== 1 ||
    !(block instanceof TmplAstDeferredBlock) ||
    block.children.length ||
    block.error ||
    block.loading ||
    !block.placeholder
  ) {
    return;
  }

  const groups = [
    ['main', block.triggers],
    ['prefetch', block.prefetchTriggers],
    ['hydrate', block.hydrateTriggers],
  ] as const;
  const triggers: NGDeferredTrigger[] = [];
  for (const [phase, group] of groups) {
    for (const trigger of Object.values(group)) {
      const node = transformTrigger(trigger, phase, text);
      if (!node) return;
      triggers.push(node);
    }
  }
  if (!triggers.length) return;
  // Angular groups triggers by phase, even when clauses are interleaved.
  triggers.sort((a, b) => a.start - b.start);
  return {
    type: 'NGDeferredParameters',
    ...location({ start: 0, end: text.length }),
    triggers,
    comments: [],
  };
}

function parseErrorParameters(text: string): NGBlockParameters | undefined {
  const { nodes, errors } = parseTemplate(errorPrefix + text + ') {}', '');
  const [block] = nodes;
  if (
    errors ||
    nodes.length !== 1 ||
    !(block instanceof TmplAstBoundaryBlock) ||
    block.errorBlocks.length !== 1 ||
    block.errorBlocks[0].children.length
  ) {
    return;
  }
  const condition = block.errorBlocks[0].expression;
  if (!condition) return;
  const start = condition.sourceSpan.start - errorPrefix.length;
  const end = condition.sourceSpan.end - errorPrefix.length;
  // Reject partial conditions, aliases and incorrect spans for repeated "when".
  if (
    start < 0 ||
    start >= end ||
    end > text.length ||
    text.slice(0, start).trim() !== 'when' ||
    text.slice(end).trim() ||
    /[\r\n\u2028\u2029]/u.test(text.slice(start, end))
  ) {
    return;
  }
  return {
    type: 'NGErrorParameters',
    ...location({ start: 0, end: text.length }),
    expression: transformExpression(condition, text, errorPrefix.length),
    comments: [],
  };
}

export function parseBlockParameters(
  blockName: string,
  text: string,
): NGBlockParameters | undefined {
  if (blockName === 'defer') return parseDeferredParameters(text);
  if (blockName === 'error') return parseErrorParameters(text);
}
