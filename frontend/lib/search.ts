import { ANSWER_TEMPLATES, DOCS } from "./mockData";
import { KnowledgeDoc, SearchResult } from "./types";

export { EXAMPLE_QUESTIONS, QUESTION_GROUPS } from "./mockData";

const STOPWORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "do", "does", "did", "how",
  "what", "when", "where", "why", "who", "which", "to", "of", "in", "on",
  "for", "and", "or", "i", "we", "you", "our", "my", "can", "could", "should",
  "would", "please", "me", "us", "it", "this", "that", "with", "about",
]);

/** Light suffix stripping so "deploying"/"deploys" still match "deploy". Not a real stemmer — good enough for keyword overlap. */
function stem(word: string): string {
  return word
    .replace(/(ing|ies|ed|es)$/, (m) => (m === "ies" ? "y" : ""))
    .replace(/([a-z])s$/, "$1");
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t))
    .map(stem);
}

/** The permission-inheritance boundary: a doc is visible only if its access list includes the viewer. */
export function filterByAccess(docs: KnowledgeDoc[], viewerEmail: string): KnowledgeDoc[] {
  return docs.filter((doc) => doc.access === "all" || doc.access.includes(viewerEmail));
}

export function scoreDocs(query: string, viewerEmail: string, docs: KnowledgeDoc[] = DOCS): SearchResult[] {
  const queryTerms = tokenize(query);
  if (queryTerms.length === 0) return [];

  const visibleDocs = filterByAccess(docs, viewerEmail);

  const results: SearchResult[] = visibleDocs.map((doc) => {
    const titleTerms = tokenize(doc.title);
    const tagTerms = doc.tags.flatMap((t) => tokenize(t));
    const bodyTerms = tokenize(doc.body + " " + doc.snippet);

    let score = 0;
    for (const qt of queryTerms) {
      if (titleTerms.includes(qt)) score += 3;
      if (tagTerms.includes(qt)) score += 2.5;
      score += bodyTerms.filter((t) => t === qt).length * 1;
    }
    return { doc, score };
  });

  return results
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);
}

export const CONFIDENCE_THRESHOLD = 3;

export interface AskResponse {
  confident: boolean;
  answer: string | null;
  confidenceScore: number;
  citedDocIds: string[];
  results: SearchResult[];
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

/**
 * `contextQuery` folds prior turns into the current query so a short
 * follow-up ("what about rollbacks?") still resolves against the earlier
 * topic — a minimal stand-in for session memory.
 */
export function ask(query: string, viewerEmail: string, contextQuery?: string): AskResponse {
  const combinedQuery = contextQuery ? `${contextQuery} ${query}` : query;
  const results = scoreDocs(combinedQuery, viewerEmail);
  const queryLower = query.toLowerCase();

  const template = ANSWER_TEMPLATES.find((t) =>
    t.keywords.some((kw) => queryLower.includes(kw) || combinedQuery.toLowerCase().includes(kw))
  );

  // A template's cited docs only count if the viewer can actually see them —
  // otherwise fall through to the generic scored path below.
  const visibleIds = new Set(filterByAccess(DOCS, viewerEmail).map((d) => d.id));
  const templateDocIds = template?.docIds.filter((id) => visibleIds.has(id)) ?? [];

  if (template && templateDocIds.length > 0) {
    const citedDocs = templateDocIds
      .map((id) => DOCS.find((d) => d.id === id))
      .filter((d): d is KnowledgeDoc => !!d);
    const citedResults: SearchResult[] = citedDocs.map((doc) => ({ doc, score: 999 }));
    const rest = results.filter((r) => !templateDocIds.includes(r.doc.id));
    const visibilityRatio = templateDocIds.length / (template.docIds.length || 1);
    return {
      confident: true,
      answer: template.answer,
      confidenceScore: clamp(Math.round(96 * visibilityRatio), 70, 97),
      citedDocIds: templateDocIds,
      results: [...citedResults, ...rest].slice(0, 6),
    };
  }

  const topScore = results[0]?.score ?? 0;
  if (topScore >= CONFIDENCE_THRESHOLD) {
    const top = results.slice(0, 2);
    const answer = top
      .map((r, i) => `${r.doc.answerSnippet} [${i + 1}]`)
      .join(" ");
    return {
      confident: true,
      answer,
      confidenceScore: clamp(Math.round((topScore / (CONFIDENCE_THRESHOLD * 3)) * 100), 55, 92),
      citedDocIds: top.map((r) => r.doc.id),
      results: results.slice(0, 6),
    };
  }

  return {
    confident: false,
    answer: null,
    confidenceScore: clamp(Math.round((topScore / CONFIDENCE_THRESHOLD) * 55), 0, 49),
    citedDocIds: [],
    results: results.slice(0, 5),
  };
}

export function search(query: string, viewerEmail: string): SearchResult[] {
  return scoreDocs(query, viewerEmail).slice(0, 10);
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

/** Splits `text` into segments, flagging ones that match a stemmed query term — for snippet highlighting. */
export function highlightSegments(text: string, query: string): TextSegment[] {
  const queryStems = new Set(tokenize(query));
  if (queryStems.size === 0) return [{ text, matched: false }];

  const parts = text.split(/(\s+)/);
  const segments: TextSegment[] = [];
  let buffer = "";
  let bufferMatched = false;

  for (const part of parts) {
    const cleaned = part.toLowerCase().replace(/[^a-z0-9]/g, "");
    const matched = cleaned.length > 1 && queryStems.has(stem(cleaned));
    if (matched === bufferMatched) {
      buffer += part;
    } else {
      if (buffer) segments.push({ text: buffer, matched: bufferMatched });
      buffer = part;
      bufferMatched = matched;
    }
  }
  if (buffer) segments.push({ text: buffer, matched: bufferMatched });
  return segments;
}
