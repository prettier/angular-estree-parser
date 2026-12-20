import { visitorKeys as nodeVisitorKeys } from './ast-transform/visitor-keys.ts';
import { visitorKeys as deferredBlockParametersNodeVisitorKeys } from './deferred-block-parameters/visitor-keys.ts';
import { visitorKeys as microsyntaxNodeVisitorKeys } from './microsyntax/visitor-keys.ts';

export const visitorKeys = {
  ...nodeVisitorKeys,
  ...microsyntaxNodeVisitorKeys,
  ...deferredBlockParametersNodeVisitorKeys,
};
