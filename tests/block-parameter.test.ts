import { isBlockParameterCandidate } from '../src/block-parameter-candidate.ts';
import { parseBlockParameter } from '../src/index.ts';

test.each([
  ['defer', 'on ', 'viewport({threshold:0.5})', ''],
  [
    'defer',
    'on idle, ',
    'viewport ( { trigger:chart, rootMargin:"100px 20px" } )',
    ', timer(500ms)',
  ],
  [
    'defer',
    'prefetch on ',
    'viewport({trigger:chart,rootMargin:"200px"})',
    ', immediate',
  ],
  ['defer', 'hydrate on idle, ', 'viewport({threshold:[0,0.5,1]})', ''],
  ['defer', 'on ', 'viewport({threshold:0.5},)', ''],
  ['defer', '\t on\t', 'viewport({threshold:0.5})', '  '],
  [
    'defer',
    'on idle,\r\n\t',
    'viewport({\r\n  threshold: [0, 0.5, 1]\r\n})',
    ', timer(500ms)',
  ],
  ['error', 'when   ', 'err.message==="404"', ''],
  ['error', 'when\n ', 'isNetworkError($error)', ''],
  ['error', 'when ', '(isTransientError($error))', ''],
  ['error', '\twhen\t', 'isNetworkError($error)', '\t '],
  ['error', 'when\r\n\t', 'isNetworkError($error)', ''],
  ['error', 'when ', 'whenReady && whenReady', ''],
  ['error', 'when ', 'shouldRetry({details:{status:404}})', ''],
  ['error', 'when ', 'err.message === "🙂 ); { ]"', ''],
])(
  'parses a parameter tree for %s (%s%s%s)',
  (blockName, prefix, expression, suffix) => {
    const input = prefix + expression + suffix;
    expect(isBlockParameterCandidate(blockName, input)).toBe(true);
    const ast = parseBlockParameter(blockName, input);

    expect(ast).toMatchObject({
      type: 'NGBlockParameter',
      blockName,
      before: prefix,
      after: suffix,
      range: [0, input.length],
      expression: {
        range: expression.startsWith('(')
          ? [prefix.length + 1, prefix.length + expression.length - 1]
          : [prefix.length, prefix.length + expression.length],
      },
    });
    expect(ast?.expression.type).not.toBe('NGEmptyExpression');
  },
);

test.each([
  ['if', 'when condition'],
  ['defer', ''],
  ['error', ''],
  ['defer', 'when ready'],
  ['defer', 'when viewport'],
  ['defer', 'on viewport'],
  ['defer', 'on viewport(chart)'],
  ['defer', 'on viewport({threshold:dynamicValue})'],
  ['defer', 'hydrate on viewport({trigger:chart,threshold:0.5})'],
  ['defer', 'on viewport({threshold:})'],
  ['defer', 'on viewport({root:element})'],
  ['defer', 'on viewport({threshold:0.5}), viewport({threshold:1})'],
  ['error', 'let err'],
  ['error', 'when = $error'],
  ['error', 'when'],
  ['error', 'when \t'],
  ['error', 'when previousError\n && wasAlreadyReported'],
  ['error', 'when previousError\r\n && wasAlreadyReported'],
  ['error', 'when previousError\r && wasAlreadyReported'],
  ['error', 'when foo +'],
])('does not return a tree for %s (%s)', (blockName, input) => {
  expect(parseBlockParameter(blockName, input)).toBeUndefined();
});

test('does not return an incorrect range for a repeated when keyword', () => {
  // Angular 22.3 can report the first "when" as the condition's source span.
  // Accept a correct range if a future compiler fixes the source span.
  expect([undefined, 5]).toContain(
    parseBlockParameter('error', 'when when')?.expression.start,
  );
});

test('locates nested ESTree nodes in the original mixed trigger parameter', () => {
  const input = 'on idle, viewport({threshold:0.5},), timer(500ms)';
  const ast = parseBlockParameter('defer', input);
  expect(ast).toMatchObject({
    before: 'on idle, ',
    expression: {
      type: 'CallExpression',
      callee: { type: 'Identifier', name: 'viewport', start: 9 },
      arguments: [
        {
          type: 'ObjectExpression',
          properties: [
            { value: { type: 'NumericLiteral', value: 0.5, range: [29, 32] } },
          ],
        },
      ],
    },
    after: ', timer(500ms)',
  });
});

test.each([
  ['if', 'viewport(x)'],
  ['defer', 'on idle, timer(1s)'],
  ['error', 'let err = $error'],
  ['error', 'whenever ready'],
])('skips unrelated %s parameters (%s)', (name, text) => {
  expect(isBlockParameterCandidate(name, text)).toBe(false);
});

test('a candidate still needs compiler validation', () => {
  const text = 'on viewport(chart)';
  expect(isBlockParameterCandidate('defer', text)).toBe(true);
  expect(parseBlockParameter('defer', text)).toBeUndefined();
});
