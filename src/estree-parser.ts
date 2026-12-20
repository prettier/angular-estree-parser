import {
  parseAction as ngParseAction,
  parseBinding as ngParseBinding,
  parseInterpolationExpression as ngParseInterpolationExpression,
  parseSimpleBinding as ngParseSimpleBinding,
  parseTemplateBindings as ngParseTemplateBindings,
} from './angular-parser.ts';
import { transformAst } from './ast-transform/index.ts';
import { transformTemplateBindings } from './microsyntax/transform-template-binding.ts';

const createAstParser =
  (
    parse:
      | typeof ngParseBinding
      | typeof ngParseSimpleBinding
      | typeof ngParseInterpolationExpression
      | typeof ngParseAction,
  ) =>
  (text: string) => {
    const { result, comments } = parse(text);
    return Object.assign(transformAst(result), { comments });
  };

export const parseAction = createAstParser(ngParseAction);
export const parseBinding = createAstParser(ngParseBinding);
export const parseSimpleBinding = createAstParser(ngParseSimpleBinding);
export const parseInterpolationExpression = createAstParser(
  ngParseInterpolationExpression,
);
export const parseTemplateBindings = (text: string) =>
  transformTemplateBindings(
    ngParseTemplateBindings(text).result.templateBindings,
    text,
  );
