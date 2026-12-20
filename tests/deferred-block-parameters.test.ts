import { outdent } from 'outdent';

import { parseDeferredBlockParameters } from '../src/index.ts';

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
