import type { LocationInformation, StartEnd } from './types.ts';
import type { NGNode } from './types.ts';

export const getCharacterIndex = (
  text: string,
  test: (character: string) => boolean,
  fromIndex: number,
) => {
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
};

export const lowercaseFirst = (string: string) =>
  string.charAt(0).toLowerCase() + string.slice(1);

export const sourceSpanToLocationInformation = ({
  start,
  end,
}: StartEnd): LocationInformation => ({ start, end, range: [start, end] });

const isParenthesized = (node: NGNode) => Boolean(node.extra?.parenthesized);

export const isOptionalObjectOrCallee = (node: NGNode): boolean => {
  while (node.type === 'TSNonNullExpression' && !isParenthesized(node)) {
    node = node.expression;
  }

  return (
    (node.type === 'OptionalCallExpression' ||
      node.type === 'OptionalMemberExpression') &&
    !isParenthesized(node)
  );
};

export const isEmptyArray = (value: unknown): value is [] =>
  Array.isArray(value) && value.length === 0;

export const isNoneEmptyArray = <T extends readonly unknown[]>(
  value: T | null | undefined,
): value is T & readonly [T[number], ...T[number][]] =>
  Array.isArray(value) && value.length > 0;
