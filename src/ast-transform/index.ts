import { type AST, type ASTWithSource } from '@angular/compiler';

import { type Source } from '../source.ts';
import { AstTransformer } from './ast-transformer.ts';
import { NodeTransformer } from './node-transformer.ts';

export const transformAstNode = (node: AST, source: Source | string) =>
  NodeTransformer.transform(node, source);

export const transformAst = (ast: ASTWithSource) =>
  new AstTransformer(ast).transform();
