import { isBlockParameterCandidate } from '../src/block-parameter-candidate.ts';
import { parseBlockParameters } from '../src/index.ts';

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
    const ast = parseBlockParameters(blockName, input);

    expect(ast?.range).toEqual([0, input.length]);
    const target =
      ast?.type === 'NGDeferredParameters'
        ? ast.triggers.find((trigger) => trigger.type === 'NGViewportTrigger')
        : ast?.expression;
    expect(target?.range).toEqual(
      expression.startsWith('(')
        ? [prefix.length + 1, prefix.length + expression.length - 1]
        : [prefix.length, prefix.length + expression.length],
    );
    expect(target?.type).not.toBe('NGEmptyExpression');
  },
);

test.each([
  ['if', 'when condition'],
  ['defer', ''],
  ['defer', 'when ready // comment'],
  ['defer', 'on timer(bad)'],
  ['error', 'when ready // comment'],
  ['error', ''],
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
  expect(parseBlockParameters(blockName, input)).toBeUndefined();
});

test('does not return an incorrect range for a repeated when keyword', () => {
  // Angular 22.3 can report the first "when" as the condition's source span.
  // Accept a correct range if a future compiler fixes the source span.
  const ast = parseBlockParameters('error', 'when when');
  expect([undefined, 5]).toContain(
    ast?.type === 'NGErrorParameters' ? ast.expression.start : undefined,
  );
});

test('preserves order, original units and nested offsets in mixed triggers', () => {
  const input = 'on idle, viewport({threshold:0.5},), timer(1s)';
  const ast = parseBlockParameters('defer', input);
  expect(ast).toMatchObject({
    type: 'NGDeferredParameters',
    triggers: [
      { type: 'NGIdleTrigger', range: [3, 7], timeout: null },
      {
        type: 'NGViewportTrigger',
        range: [9, 35],
        reference: null,
        options: {
          type: 'ObjectExpression',
          range: [18, 33],
          properties: [
            {
              key: { name: 'threshold', range: [19, 28] },
              value: {
                type: 'NumericLiteral',
                value: 0.5,
                range: [29, 32],
                extra: { raw: '0.5' },
              },
            },
          ],
        },
      },
      { type: 'NGTimerTrigger', delay: 1000, range: [37, 46] },
    ],
  });
});

test.each([
  [
    'on viewport',
    'main',
    { type: 'NGViewportTrigger', reference: null, options: null },
  ],
  [
    'on viewport(chart)',
    'main',
    { type: 'NGViewportTrigger', reference: 'chart', options: null },
  ],
  ['hydrate never', 'hydrate', { type: 'NGNeverTrigger' }],
  ['prefetch on immediate', 'prefetch', { type: 'NGImmediateTrigger' }],
  [
    'on interaction(button)',
    'main',
    { type: 'NGInteractionTrigger', reference: 'button' },
  ],
  ['on hover(link)', 'main', { type: 'NGHoverTrigger', reference: 'link' }],
  ['on idle(2s)', 'main', { type: 'NGIdleTrigger', timeout: 2000 }],
  [
    'when viewport',
    'main',
    { type: 'NGWhenTrigger', expression: { name: 'viewport', range: [5, 13] } },
  ],
  [
    'prefetch when x && y',
    'prefetch',
    {
      type: 'NGWhenTrigger',
      expression: { type: 'LogicalExpression', right: { range: [19, 20] } },
    },
  ],
  [
    'hydrate when ready',
    'hydrate',
    { type: 'NGWhenTrigger', expression: { name: 'ready' } },
  ],
] as const)('parses %s', (input, phase, trigger) => {
  expect(parseBlockParameters('defer', input)).toMatchObject({
    type: 'NGDeferredParameters',
    triggers: [{ ...trigger, phase }],
  });
});

test('keeps the extracted reference separate from viewport options', () => {
  const text =
    'on viewport({threshold:0.2, "trigger": chart, rootMargin:"1px"})';
  expect(parseBlockParameters('defer', text)).toMatchObject({
    triggers: [
      {
        reference: 'chart',
        options: {
          properties: [
            { key: { name: 'threshold' } },
            { key: { name: 'rootMargin' } },
          ],
        },
      },
    ],
  });
});

test('rebases nested expression spans without changing raw values', () => {
  const text = 'when check(item?.name, "🙂")';
  expect(parseBlockParameters('error', text)).toMatchObject({
    type: 'NGErrorParameters',
    expression: {
      type: 'CallExpression',
      callee: { range: [5, 10] },
      arguments: [
        { type: 'OptionalMemberExpression', property: { range: [17, 21] } },
        { extra: { raw: '"🙂"' }, range: [23, 27] },
      ],
    },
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
  const text = 'on viewport({threshold:invalid})';
  expect(isBlockParameterCandidate('defer', text)).toBe(true);
  expect(parseBlockParameters('defer', text)).toBeUndefined();
});

test('uses the original source for every viewport option after another trigger', () => {
  const input = `on idle, viewport ( { rootMargin:'100px 20px', scrollMargin:'50px', threshold:[0,0.5,1] } ), timer(500ms)`;
  expect(parseBlockParameters('defer', input)).toMatchObject({
    triggers: [
      { type: 'NGIdleTrigger' },
      {
        options: {
          properties: [
            { value: { extra: { raw: "'100px 20px'" } } },
            { value: { extra: { raw: "'50px'" } } },
            {
              value: {
                elements: [
                  { extra: { raw: '0' } },
                  { extra: { raw: '0.5' } },
                  { extra: { raw: '1' } },
                ],
              },
            },
          ],
        },
      },
      { delay: 500 },
    ],
  });
});

test('accepts a trailing comma without changing the last trigger range', () => {
  expect(parseBlockParameters('defer', 'on idle,')).toMatchObject({
    triggers: [{ range: [3, 7] }],
  });
});

test('parses a complete header in source order across phases', () => {
  const input =
    'prefetch when x && y; on idle, viewport({trigger:chart,threshold:0.5}); hydrate never; when ready;';
  const ast = parseBlockParameters('defer', input);
  expect(ast).toMatchObject({
    range: [0, input.length],
    triggers: [
      {
        phase: 'prefetch',
        type: 'NGWhenTrigger',
        expression: { right: { name: 'y' } },
      },
      { phase: 'main', type: 'NGIdleTrigger' },
      {
        phase: 'main',
        type: 'NGViewportTrigger',
        reference: 'chart',
        options: { properties: [{ value: { extra: { raw: '0.5' } } }] },
      },
      { phase: 'hydrate', type: 'NGNeverTrigger' },
      { phase: 'main', type: 'NGWhenTrigger', expression: { name: 'ready' } },
    ],
  });
  assert(ast?.type === 'NGDeferredParameters');
  expect(ast.triggers.map(({ start, end }) => input.slice(start, end))).toEqual(
    [
      'when x && y',
      'idle',
      'viewport({trigger:chart,threshold:0.5})',
      'never',
      'when ready',
    ],
  );
});

test('accepts multiple on clauses and an extracted reference with no other options', () => {
  expect(
    parseBlockParameters('defer', 'on idle; on viewport({trigger:chart})'),
  ).toMatchObject({
    triggers: [
      { type: 'NGIdleTrigger' },
      { reference: 'chart', options: { properties: [] } },
    ],
  });
});

test.each([
  'on idle; on idle',
  'when ready // comment; on idle',
  'on idle; prefetch on timer(bad)',
])('rejects invalid or partially consumed headers (%s)', (input) => {
  expect(parseBlockParameters('defer', input)).toBeUndefined();
});
