import { tokenize } from "../text";
import type { AnswerTemplate, KnowledgeDoc, SearchResult } from "../types";

/**
 * Every function here receives documents that are ALREADY permission-filtered.
 * Never pass in the full document set.
 */

const MIN_SCORE = 3;
/** More than half the question has to match, or "wifi password" would return the password policy. */
const MIN_COVERAGE = 0.51;

export interface AskResult {
  confident: boolean;
  answer: string | null;
  confidenceScore: number;
  citedDocIds: string[];
  results: SearchResult[];
}

interface Scored extends SearchResult {
  /** Share of distinct query terms that appear anywhere in the document. */
  coverage: number;
}

function scoreDocs(query: string, docs: KnowledgeDoc[]): Scored[] {
  const terms = [...new Set(tokenize(query))];
  if (terms.length === 0) return [];

  return docs
    .map((doc) => {
      const title = new Set(tokenize(doc.title));
      const tags = new Set(doc.tags.flatMap(tokenize));
      const body = tokenize(`${doc.body} ${doc.snippet} ${doc.answerSnippet}`);
      let score = 0;
      let matched = 0;
      for (const term of terms) {
        const inBody = body.filter((t) => t === term).length;
        const points = (title.has(term) ? 3 : 0) + (tags.has(term) ? 2.5 : 0) + Math.min(inBody, 3);
        if (points > 0) matched++;
        score += points;
      }
      return { doc, score, coverage: matched / terms.length };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score * b.coverage - a.score * a.coverage);
}

const strip = ({ doc, score }: Scored): SearchResult => ({ doc, score });

export function search(query: string, visibleDocs: KnowledgeDoc[]): SearchResult[] {
  return scoreDocs(query, visibleDocs).slice(0, 10).map(strip);
}

/** Best curated answer for the query, only if the viewer can see EVERY source it draws on. */
function matchTemplate(query: string, templates: AnswerTemplate[], visible: Map<string, KnowledgeDoc>) {
  const terms = new Set(tokenize(query));
  let best: { template: AnswerTemplate; strength: number; coverage: number } | null = null;

  for (const template of templates) {
    if (template.docIds.length === 0 || !template.docIds.every((id) => visible.has(id))) continue;

    const hit = new Set<string>();
    let strength = 0;
    for (const keyword of template.keywords) {
      const parts = tokenize(keyword);
      if (parts.length > 0 && parts.every((p) => terms.has(p))) {
        strength += parts.length * parts.length; // phrases beat single words
        parts.forEach((p) => hit.add(p));
      }
    }
    if (strength === 0) continue;

    const sourceTerms = new Set(
      template.docIds.flatMap((id) => {
        const d = visible.get(id)!;
        return tokenize(`${d.title} ${d.tags.join(" ")} ${d.snippet} ${d.answerSnippet} ${d.body}`);
      })
    );
    const covered = [...terms].filter((t) => hit.has(t) || sourceTerms.has(t)).length;
    const coverage = covered / terms.size;
    if (coverage < MIN_COVERAGE) continue;
    const total = strength * coverage;
    if (!best || total > best.strength) best = { template, strength: total, coverage };
  }
  return best;
}

function answerFrom(query: string, docs: KnowledgeDoc[], templates: AnswerTemplate[]): AskResult {
  const visible = new Map(docs.map((d) => [d.id, d]));
  const scored = scoreDocs(query, docs);
  const match = matchTemplate(query, templates, visible);

  if (match) {
    const { docIds, answer } = match.template;
    const cited = docIds.map((id) => ({
      doc: visible.get(id)!,
      score: scored.find((s) => s.doc.id === id)?.score ?? MIN_SCORE,
    }));
    const rest = scored.filter((s) => !docIds.includes(s.doc.id)).map(strip);
    return {
      confident: true,
      answer,
      confidenceScore: Math.round(60 + 37 * match.coverage),
      citedDocIds: docIds,
      results: [...cited, ...rest].slice(0, 6),
    };
  }

  const top = scored[0];
  if (top && top.score >= MIN_SCORE && top.coverage >= MIN_COVERAGE) {
    const cited = scored
      .slice(0, 2)
      .filter((s, i) => i === 0 || (s.coverage >= top.coverage && s.score >= top.score * 0.6));
    return {
      confident: true,
      answer: cited.map((s, i) => `${s.doc.answerSnippet} [${i + 1}]`).join(" "),
      confidenceScore: Math.round(50 + 40 * top.coverage),
      citedDocIds: cited.map((s) => s.doc.id),
      results: scored.slice(0, 6).map(strip),
    };
  }

  return {
    confident: false,
    answer: null,
    confidenceScore: top ? Math.min(45, Math.round(45 * top.coverage)) : 0,
    citedDocIds: [],
    results: scored.slice(0, 5).map(strip),
  };
}

/**
 * Answers `query` on its own first. Only if that fails is the previous question
 * added as context, so a follow-up about something new isn't dragged back.
 */
export function ask(
  query: string,
  docs: KnowledgeDoc[],
  templates: AnswerTemplate[],
  contextQuery?: string
): AskResult {
  const direct = answerFrom(query, docs, templates);
  if (direct.confident || !contextQuery || tokenize(query).length === 0) return direct;
  // The follow-up's own words must appear in the visible content, or there is nothing to follow up on.
  if (direct.results.length === 0) return direct;
  const withContext = answerFrom(`${contextQuery} ${query}`, docs, templates);
  return withContext.confident ? withContext : direct;
}
