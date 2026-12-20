/** Cheap prefilter for callers that load the Angular compiler lazily. */
export function isBlockParameterCandidate(blockName: string, text: string) {
  return (
    (blockName === 'defer' && text.includes('viewport')) ||
    (blockName === 'error' && /^when\s/u.test(text.trimStart()))
  );
}
