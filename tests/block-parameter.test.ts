import { getBlockParameterExpressionRange } from '../src/index.ts';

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
  'returns source offsets for %s (%s%s%s)',
  (blockName, prefix, expression, suffix) => {
    const input = prefix + expression + suffix;
    const range = getBlockParameterExpressionRange(blockName, input);

    expect(range).toEqual({
      start: prefix.length,
      end: prefix.length + expression.length,
    });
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
])('does not return a range for %s (%s)', (blockName, input) => {
  expect(getBlockParameterExpressionRange(blockName, input)).toBeUndefined();
});

test('does not return an incorrect range for a repeated when keyword', () => {
  // Angular 22.3 can report the first "when" as the condition's source span.
  // Accept a correct range if a future compiler fixes the source span.
  expect([undefined, { start: 5, end: 9 }]).toContainEqual(
    getBlockParameterExpressionRange('error', 'when when'),
  );
});
