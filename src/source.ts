import { type AST, type ParseSourceSpan } from '@angular/compiler';
import type * as babel from '@babel/types';

import type { NGAst, NGNodeTypes, Range, StartEnd } from './types.ts';
import { sourceSpanToLocationInformation } from './utilities.ts';

export type RawLocationInformation = AST | ParseSourceSpan | StartEnd | Range;
export type LocationInformation = StartEnd & { range: Range };
export type IncompleteNode<Node extends { type: NGNodeTypes }> =
  Partial<Node> & { type: Node['type'] };

export class Source {
  text;
  offset;

  constructor({ text, offset = 0 }: { text: string; offset?: number }) {
    this.text = text;
    this.offset = offset;
  }

  transformSpan(span: StartEnd): LocationInformation {
    return sourceSpanToLocationInformation(span);
  }

  createNode<T extends NGAst>(
    properties: IncompleteNode<T>,
    location?: RawLocationInformation,
  ) {
    let start: number | undefined | null = properties.start;
    let end: number | undefined | null = properties.end;
    const range: Range | undefined = properties.range;

    if (location) {
      if (Array.isArray(location)) {
        [start, end] = location;
      } else {
        ({ start, end } = (location as AST).sourceSpan ?? location);
      }
    }

    /* c8 ignore next 4 @preserve */
    if (range) {
      [start, end] = range;
    }

    /* c8 ignore next 3 @preserve */
    if (!(typeof start === 'number' && typeof end === 'number')) {
      throw new Error('Missing location information');
    }

    const node = {
      ...properties,
    };

    switch (node.type) {
      case 'NumericLiteral':
      case 'StringLiteral':
      case 'RegExpLiteral': {
        const raw = this.text.slice(start, end);
        const { value } = node as unknown as
          babel.NumericLiteral | babel.StringLiteral;
        node.extra = { ...node.extra, raw, rawValue: value };
        break;
      }
    }

    const { offset } = this;
    start -= offset;
    end -= offset;
    node.start = start;
    node.end = end;
    node.range = [start, end];

    return node as T & LocationInformation;
  }
}
