import {
  ParseLocation,
  ParseSourceFile,
  ParseSourceSpan,
} from '@angular/compiler';

const FILE_NAME = 'test.html';

export type ParseContext = {
  text: string;
  file: ParseSourceFile;
  start: ParseLocation;
  end: ParseLocation;
  sourceSpan: ParseSourceSpan;
};

// https://github.com/angular/angular/blob/5e9707dc84e6590ec8c9d41e7d3be7deb2fa7c53/packages/compiler/test/expression_parser/utils/span.ts
const getParseSourceSpan = (text: string): ParseContext => {
  const file = new ParseSourceFile(text, FILE_NAME);
  const start = new ParseLocation(file, 0, 0, 0);
  const end = start.moveBy(text.length);
  const sourceSpan = new ParseSourceSpan(start, end);
  return {
    text,
    file,
    start,
    end,
    sourceSpan,
  };
};

export { FILE_NAME, getParseSourceSpan };
