import { getCharacterIndex, lowercaseFirst } from '../src/utilities.ts';

test('getCharacterIndex', () => {
  expect(
    getCharacterIndex('foobar', (character) => /^o$/.test(character), 0),
  ).toBe(1);
  expect(
    getCharacterIndex('foobar', (character) => /^o$/.test(character), 1),
  ).toBe(1);
  expect(getCharacterIndex('foobar', (character) => character === 'o', 0)).toBe(
    1,
  );
  expect(() =>
    getCharacterIndex('foobar', (character) => character === '_', 0),
  ).toThrow();
});

test('lowercaseFirst', () => {
  expect(lowercaseFirst('FOO')).toBe('fOO');
  expect(lowercaseFirst('F')).toBe('f');
  expect(lowercaseFirst('')).toBe('');
});
