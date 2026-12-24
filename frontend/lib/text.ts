/** Text helpers shared by the server (scoring) and the browser (highlighting). */

const STOPWORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "be", "do", "does", "did", "how",
  "what", "when", "where", "why", "who", "whom", "which", "to", "of", "in", "on", "at", "by", "from",
  "for", "and", "or", "i", "we", "you", "our", "my", "your", "can", "could", "should",
  "would", "will", "please", "me", "us", "it", "its", "this", "that", "with", "about", "as",
  "find", "tell", "show", "give", "get", "need", "want", "have", "has", "there", "any", "if", "use", "run", "work", "s", "t",
]);

/** Light suffix stripping so "deploying"/"deploys" still match "deploy". Good enough for keyword overlap. */
export function stem(word: string): string {
  if (word.length < 4) return word;
  let w = word;
  if (w.endsWith("ies")) w = w.slice(0, -3) + "y";
  else if (w.endsWith("ing") && w.length > 5) w = w.slice(0, -3);
  else if (w.endsWith("ed") && w.length > 4) w = w.slice(0, -2);
  else if (w.endsWith("es") && w.length > 4) w = w.slice(0, -2);
  else if (w.endsWith("s") && !w.endsWith("ss")) w = w.slice(0, -1);
  if (w.length > 3 && w.endsWith("e")) w = w.slice(0, -1);
  return w.replace(/([b-df-hj-np-tv-z])\1$/, "$1");
}

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .split(" ")
    .filter((t) => t.length > 1 && !STOPWORDS.has(t))
    .map(stem);
}

export function isQuestionLike(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;
  if (trimmed.endsWith("?")) return true;
  const firstWord = trimmed.toLowerCase().split(/\s+/)[0];
  return ["how", "what", "why", "when", "where", "who", "which", "can", "does", "do", "should", "is", "are"].includes(
    firstWord
  );
}

export interface TextSegment {
  text: string;
  matched: boolean;
}

/** Splits `text` into segments, flagging ones that match a query term. */
export function highlightSegments(text: string, query: string): TextSegment[] {
  const queryStems = new Set(tokenize(query));
  if (queryStems.size === 0) return [{ text, matched: false }];

  const segments: TextSegment[] = [];
  for (const part of text.split(/([\p{L}\p{N}]+)/u)) {
    if (!part) continue;
    const matched = tokenize(part).some((t) => queryStems.has(t));
    const last = segments[segments.length - 1];
    if (last && last.matched === matched) last.text += part;
    else segments.push({ text: part, matched });
  }
  return segments;
}
