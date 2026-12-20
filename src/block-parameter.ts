import {
  parseTemplate,
  TmplAstBoundaryBlock,
  TmplAstDeferredBlock,
} from '@angular/compiler';

import { parseBinding } from './estree-parser.ts';
import { type StartEnd } from './types.ts';

function getViewportRange(text: string): StartEnd | undefined {
  if (!text.includes('viewport')) {
    return;
  }

  const prefix = '@defer (';
  // A viewport trigger without an explicit reference needs a placeholder.
  const { nodes, errors } = parseTemplate(
    prefix + text + ') {} @placeholder {<div></div>}',
    '',
  );
  const [block] = nodes;
  if (errors || !(block instanceof TmplAstDeferredBlock)) {
    return;
  }

  const viewport =
    block.triggers.viewport ??
    block.prefetchTriggers.viewport ??
    block.hydrateTriggers.viewport;

  if (viewport?.options && viewport.nameSpan) {
    return {
      start: viewport.nameSpan.start.offset - prefix.length,
      end: viewport.sourceSpan.end.offset - prefix.length,
    };
  }
}

function getErrorConditionRange(text: string): StartEnd | undefined {
  const prefix = '@boundary {} @error (';
  const { nodes, errors } = parseTemplate(prefix + text + ') {}', '');
  const [block] = nodes;
  if (errors || !(block instanceof TmplAstBoundaryBlock)) {
    return;
  }

  const condition = block.errorBlocks[0]?.expression;
  if (!condition) {
    return;
  }

  const start = condition.sourceSpan.start - prefix.length;
  const end = condition.sourceSpan.end - prefix.length;

  // The compiler can omit part of a multiline condition. Do not return
  // a partial expression or mistake an alias for a condition.
  if (
    text.slice(0, start).trim() === 'when' &&
    !text.slice(end).trim() &&
    !/[\r\n\u2028\u2029]/u.test(text.slice(start, end))
  ) {
    return { start, end };
  }
}

/**
 * Finds an Angular expression in a single HTML AST block parameter.
 * Returns offsets relative to the parameter text, or undefined if the
 * parameter is unsupported, invalid, or cannot be parsed without loss.
 */
function getBlockParameterExpressionRange(
  blockName: string,
  text: string,
): StartEnd | undefined {
  const range =
    blockName === 'defer'
      ? getViewportRange(text)
      : blockName === 'error'
        ? getErrorConditionRange(text)
        : undefined;

  if (
    range &&
    range.start >= 0 &&
    range.start < range.end &&
    range.end <= text.length
  ) {
    return range;
  }
}

export type NGBlockParameter = {
  type: 'NGBlockParameter';
  blockName: 'defer' | 'error';
  range: [number, number];
  start: number;
  end: number;
  before: string;
  expression: Omit<ReturnType<typeof parseBinding>, 'comments'>;
  after: string;
  comments: ReturnType<typeof parseBinding>['comments'];
};

/**
 * Parses one complete HTML AST block parameter. Preserve text outside the
 * embedded expression until Angular exposes its trigger AST as a tooling API.
 */
export function parseBlockParameter(
  blockName: string,
  text: string,
): NGBlockParameter | undefined {
  if (blockName !== 'defer' && blockName !== 'error') {
    return;
  }

  const range = getBlockParameterExpressionRange(blockName, text);
  if (!range) {
    return;
  }

  const { start, end } = range;
  const before = text.slice(0, start);
  let source = text.slice(start, end);

  if (blockName === 'defer') {
    // The trigger grammar allows a trailing comma. Keep the input width so
    // the ESTree ranges still point into the original parameter.
    source = source.replace(/,(\s*\))$/u, ' $1');
  }

  const { comments, ...expression } = parseBinding(
    before.replace(/\S/g, ' ') + source,
  );

  return {
    type: 'NGBlockParameter',
    blockName,
    start: 0,
    end: text.length,
    range: [0, text.length],
    before,
    expression,
    after: text.slice(end),
    comments,
  };
}
