import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: ['src/index.ts', 'src/block-parameter-candidate.ts'],
  deps: {
    neverBundle: ['@babel/types'],
  },
  fixedExtension: false,
  dts: true,
});
