import type { LocationInformation, StartEnd } from './types.ts';
import type { NGNode } from './types.ts';

export function getCharacterIndex(
  text: string,
  test: (character: string) => boolean,
  fromIndex: number,
) {
  for (let index = fromIndex; index < text.length; index++) {
    const character = text[index];

    if (test(character)) {
      return index;
    }
  }

  /* c8 ignore next 4 @preserve */
  throw new Error(
    `Cannot find character from index ${fromIndex} in ${JSON.stringify(text)}`,
  );
}

export function lowercaseFirst(string: string) {
  return string.charAt(0).toLowerCase() + string.slice(1);
}

export function sourceSpanToLocationInformation(
  span: StartEnd,
): LocationInformation {
  const { start, end } = span;
  return {
    start,
    end,
    range: [start, end],
  };
}

function isParenthesized(node: NGNode) {
  return Boolean(node.extra?.parenthesized);
}

export function isOptionalObjectOrCallee(node: NGNode): boolean {
  if (node.type === 'TSNonNullExpression' && !isParenthesized(node)) {
    return isOptionalObjectOrCallee(node.expression);
  }

  return (
    (node.type === 'OptionalCallExpression' ||
      node.type === 'OptionalMemberExpression') &&
    !isParenthesized(node)
  );
}
