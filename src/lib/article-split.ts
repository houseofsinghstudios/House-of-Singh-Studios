// Where an article's text makes room for something placed inside it (the cost articles' quote strip,
// since Dec 2026): just before its second h2 block. Pure, so it is tested without React. Splitting
// before a heading never cuts a list, whose items are consecutive list blocks.
type Block = { _type?: string; style?: string };

const isH2 = (b: Block) => b?._type === "block" && b.style === "h2";

// The blocks before the second h2 and from it on, or null when the text has fewer than two.
export function splitBeforeSecondH2<T extends Block>(body: T[]): { before: T[]; after: T[] } | null {
  let seen = 0;
  const at = body.findIndex((b) => isH2(b) && ++seen === 2);
  return at < 0 ? null : { before: body.slice(0, at), after: body.slice(at) };
}
