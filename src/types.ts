import { type NGNode } from './ast-transform/node-types.ts';
import type { NGBlockParameter, NGDeferredTrigger } from './block-parameter.ts';
import { type NGMicrosyntaxNode } from './microsyntax/microsyntax-node-types.ts';

export type NGAst =
  NGNode | NGMicrosyntaxNode | NGBlockParameter | NGDeferredTrigger;
export type NGNodeTypes = NGAst['type'];
export type NGNodeMap = {
  [NodeType in NGNodeTypes]: Extract<NGAst, { type: NodeType }>;
};

export type { NGBlockParameter, NGDeferredTrigger };
export type * from './ast-transform/node-types.ts';
export type * from './microsyntax/microsyntax-node-types.ts';
