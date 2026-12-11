export interface GraphemeToken {
  text: string;
  isWhitespace: boolean;
  index: number;
}

export interface WordGroup {
  wordIndex: number;
  isWhitespace: boolean;
  chars: GraphemeToken[];
}

export function tokenizeIntoWordGroups(input: string): {
  groups: WordGroup[];
  totalGraphemes: number;
} {
  let graphemes: string[];

  const intlWithSeg = typeof Intl !== 'undefined'
    ? (Intl as unknown as {
        Segmenter?: new (
          locale: string,
          opts: { granularity: string }
        ) => { segment: (s: string) => Iterable<{ segment: string }> };
      })
    : undefined;

  if (intlWithSeg && typeof intlWithSeg.Segmenter === 'function') {
    const segmenter = new intlWithSeg.Segmenter('vi', { granularity: 'grapheme' });
    graphemes = Array.from(segmenter.segment(input), (s) => s.segment);
  } else {
    graphemes = Array.from(input);
  }

  const groups: WordGroup[] = [];
  let currentChars: GraphemeToken[] = [];
  let currentIsWs: boolean | null = null;
  let wordIndex = 0;

  graphemes.forEach((ch, index) => {
    const isWs = /\s/.test(ch);
    if (currentIsWs === null || currentIsWs === isWs) {
      currentIsWs = isWs;
      currentChars.push({ text: ch, isWhitespace: isWs, index });
    } else {
      groups.push({
        wordIndex: wordIndex++,
        isWhitespace: currentIsWs,
        chars: currentChars,
      });
      currentIsWs = isWs;
      currentChars = [{ text: ch, isWhitespace: isWs, index }];
    }
  });

  if (currentChars.length > 0 && currentIsWs !== null) {
    groups.push({
      wordIndex: wordIndex++,
      isWhitespace: currentIsWs,
      chars: currentChars,
    });
  }

  return {
    groups,
    totalGraphemes: graphemes.length,
  };
}
