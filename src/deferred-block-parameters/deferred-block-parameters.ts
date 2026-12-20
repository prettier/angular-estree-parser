import {
  parseTemplate,
  type ParseTemplateOptions,
  TmplAstDeferredBlock,
} from '@angular/compiler';

import { Source } from '../source.ts';
import { FILE_NAME } from '../source-span.ts';
import { isEmptyArray, isNoneEmptyArray } from '../utilities.ts';
import { type NGDeferredBlockParameters } from './node-types.ts';
import { transformDeferredBlockTriggers } from './transform-deferred-block-triggers.ts';

const prefix = '@defer(\n';
const suffix = '\n){}';
const prefixLength = prefix.length;
const templateParseOptions: ParseTemplateOptions = {
  preserveWhitespaces: true,
  preserveLineEndings: true,
  preserveSignificantWhitespace: true,
  enableBlockSyntax: true,
};

function getDeferredBlockTriggers(input: string) {
  const text = `${prefix}${input}${suffix}`;
  const parsed = parseTemplate(text, FILE_NAME, templateParseOptions);

  const { errors } = parsed;

  if (isNoneEmptyArray(errors)) {
    // TODO: More information
    throw new Error(errors[0].msg);
  }

  const { nodes } = parsed;

  if (!(
    isEmptyArray(parsed.styleUrls) &&
    isEmptyArray(parsed.styles) &&
    isEmptyArray(parsed.ngContentSelectors) &&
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
    source: new Source({ text, offset: prefixLength }),
    triggers: block.triggers,
    prefetchTriggers: block.prefetchTriggers,
    hydrateTriggers: block.hydrateTriggers,
  };
}

function parseDeferredBlockParameters(
  input: string,
): NGDeferredBlockParameters {
  const { source, triggers, prefetchTriggers, hydrateTriggers } =
    getDeferredBlockTriggers(input);
  const start = prefixLength;
  const end = prefixLength + input.length;
  const node = source.createNode<NGDeferredBlockParameters>({
    type: 'NGDeferredBlockParameters',
    triggers: transformDeferredBlockTriggers(triggers, source),
    prefetchTriggers: transformDeferredBlockTriggers(prefetchTriggers, source),
    hydrateTriggers: transformDeferredBlockTriggers(hydrateTriggers, source),
    start,
    end,
  });

  return node;
}

export { parseDeferredBlockParameters };
