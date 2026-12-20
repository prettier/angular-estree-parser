# angular-estree-parser

[![Build Status][github_actions_badge]][github_actions_link]
[![Coverage][coverage_badge]][coverage_link]
[![Npm Version][package_version_badge]][package_link]
[![MIT License][license_badge]][license_link]

[github_actions_badge]: https://img.shields.io/github/actions/workflow/status/prettier/angular-estree-parser/ci.yml
[github_actions_link]: https://github.com/prettier/angular-estree-parser/actions?query=workflow%3ACI+branch%3Amain
[coverage_badge]: https://img.shields.io/codecov/c/github/prettier/angular-estree-parser/main.svg
[coverage_link]: https://codecov.io/gh/prettier/angular-estree-parser
[license_badge]: https://img.shields.io/npm/l/angular-estree-parser.svg
[license_link]: https://github.com/prettier/angular-estree-parser/blob/main/LICENSE
[package_version_badge]: https://img.shields.io/npm/v/angular-estree-parser.svg
[package_link]: https://www.npmjs.com/package/angular-estree-parser

A parser that converts Angular source code into an ESTree-compatible form

[Changelog](https://github.com/prettier/angular-estree-parser/blob/main/CHANGELOG.md)

## Install

```sh
# using npm
npm install --save angular-estree-parser @angular/compiler

# using yarn
yarn add angular-estree-parser @angular/compiler
```

## Usage

```js
import * as ngEstreeParser from 'angular-estree-parser';

const ast = ngEstreeParser.parseBinding('a | b:c');
//=> { type: "NGPipeExpression", ... }
```

## API

- `parseAction(input: string): AST` for `(target)="input"`
- `parseBinding(input: string): AST` for `[target]="input"`
- `parseInterpolationExpression(input: string): AST` for `{{input}}`
- `parseTemplateBindings(input: string): AST` for `*directive="input"`
- `isBlockParameterCandidate(blockName: string, input: string): boolean` from `angular-estree-parser/block-parameter-candidate` is a compiler-free prefilter for viewport and boundary condition formatting. Use the parser directly to inspect all triggers.
- `parseBlockParameter(blockName: string, input: string): NGBlockParameter | undefined` for Angular control flow. Pass a single parameter from the HTML AST, excluding the surrounding parentheses. A deferred parameter contains a phase (`main`, `prefetch` or `hydrate`) and triggers in source order. A boundary `@error` condition contains an ESTree expression. All offsets are relative to the input. Returns `undefined` when the parameter is unsupported or cannot be parsed without loss.

```js
const parameter = ngEstreeParser.parseBlockParameter(
  'defer',
  'on idle, viewport({threshold:0.5}), timer(500ms)',
);
// parameter.type: NGDeferredParameter
// parameter.triggers[0].type: NGIdleTrigger
// parameter.triggers[1].options.type: ObjectExpression
// parameter.triggers[2].delay: 500 (milliseconds)
```

## Development

```sh
# lint
yarn run lint

# build
yarn run build

# test
yarn run test
```

## License

MIT © [Ika](https://github.com/ikatyang)
