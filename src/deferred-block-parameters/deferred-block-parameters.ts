import {
  parseTemplate,
  type ParseTemplateOptions,
  TmplAstDeferredBlock,
} from '@angular/compiler';

import { Source } from '../source.ts';
import { FILE_NAME } from '../source-span.ts';
import { type NGDeferredBlockParameters } from './node-types.ts';
import { transformDeferredBlockTriggers } from './transform-deferred-block-triggers.ts';

const prefix = '@defer(\n';
const suffix = '\n){}';
const templateParseOptions: ParseTemplateOptions = {
  preserveWhitespaces: true,
  preserveLineEndings: true,
  preserveSignificantWhitespace: true,
  enableBlockSyntax: true,
};

const isEmptyArray = (value: unknown): value is [] =>
  Array.isArray(value) && value.length === 0;
const isNoneEmptyArray = <T extends readonly unknown[]>(
  value: T | null | undefined,
): value is T & readonly [T[number], ...T[number][]] =>
  Array.isArray(value) && value.length > 0;

function getDeferredBlockTriggers(input: string) {
  const template = parseTemplate(input, FILE_NAME, templateParseOptions);

  const { errors } = template;

  if (isNoneEmptyArray(errors)) {
    // TODO: More information
    throw new Error(errors[0].msg);
  }

  const { nodes } = template;

  if (!(
    isEmptyArray(template.styleUrls) &&
    isEmptyArray(template.styles) &&
    isEmptyArray(template.ngContentSelectors) &&
    Array.isArray(nodes) &&
    nodes.length === 1 &&
    nodes[0] instanceof TmplAstDeferredBlock
  )) {
    throw new Error('Unexpected error');
  }

  const [block] = nodes;

  if (!(
    isEmptyArray(block.children) &&
    !block.placeholder &&
    !block.loading &&
    !block.error
  )) {
    throw new Error('Unexpected error');
  }

  return {
    triggers: block.triggers,
    prefetchTriggers: block.prefetchTriggers,
    hydrateTriggers: block.hydrateTriggers,
  };
}

function parseDeferredBlockParameters(
  input: string,
): NGDeferredBlockParameters {
  const text = `${prefix}${input}${suffix}`;
  const { triggers, prefetchTriggers, hydrateTriggers } =
    getDeferredBlockTriggers(text);
  const source = new Source(text);
  const start = prefix.length;
  const end = prefix.length + input.length;
  const node = source.createNode<NGDeferredBlockParameters>({
    type: 'NGDeferredBlockParameters',
    triggers: transformDeferredBlockTriggers(triggers, source),
    prefetchTriggers: transformDeferredBlockTriggers(prefetchTriggers, source),
    hydrateTriggers: transformDeferredBlockTriggers(hydrateTriggers, source),
    start,
    end,
  });

  // TODO: Fix the ranges
  return node;
}

export { parseDeferredBlockParameters };
