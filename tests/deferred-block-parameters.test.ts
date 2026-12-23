import { outdent } from 'outdent';

import { type NGViewportDeferredTrigger } from '../src/deferred-block-parameters/node-types.ts';
import { parseDeferredBlockParameters } from '../src/index.ts';
import { parseBabelExpression } from './helpers.ts';

const testCases = [
  outdent`
    on idle, viewport ( { trigger:chart, rootMargin:'100px 20px', scrollMargin:'50px', threshold:[0,0.5,1] } ), timer(500ms);
    prefetch on viewport({trigger:chart, rootMargin:'200px'}), immediate;
    hydrate on idle, viewport({threshold:0.5})
  `,
];

for (const testCase of testCases) {
  test(testCase, () => {
    const input = testCase;
    const ast = parseDeferredBlockParameters(input);
    const { start, end } = ast;
    expect({ start, end }).toStrictEqual({ start: 0, end: input.length });
    expect(ast).toMatchSnapshot();
  });
}

test('object location', () => {
  const text = `{trigger:chart, rootMargin:'200px'}`;
  const prefix = 'on viewport(';
  const suffix = ')';
  const objectExpression = (
    parseDeferredBlockParameters(`${prefix}${text}${suffix}`)
      .triggers[0] as NGViewportDeferredTrigger
  ).options?.properties[0];
  const babelAst = parseBabelExpression(
    `${' '.repeat(prefix.length)}${text}${' '.repeat(suffix.length)}`,
  ).properties[1];

  expect(objectExpression).toStrictEqual(babelAst);
});

test.skip('object location 2', () => {
  const text = `{threshold:0.25,rootMargin:'1px'}`;
  const prefix = 'on hover(chart), viewport(';
  const suffix = '), timer(1s)';
  const objectExpression = (
    parseDeferredBlockParameters(`${prefix}${text}${suffix}`)
      .triggers[1] as NGViewportDeferredTrigger
  ).options;

  console.log(objectExpression);
  const babelAst = parseBabelExpression(
    `${' '.repeat(prefix.length)}${text}${' '.repeat(suffix.length)}`,
  );
  delete babelAst.comments;

  expect(objectExpression).toStrictEqual(babelAst);
});
