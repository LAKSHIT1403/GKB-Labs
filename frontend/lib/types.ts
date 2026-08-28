export type SourceType = "slack" | "gdrive" | "github";

export type Department =
  | "Engineering"
  | "Product"
  | "Design"
  | "People"
  | "Finance & Legal"
  | "Marketing"
  | "Sales"
  | "Security"
  | "Support"
  | "Leadership";

export interface KnowledgeDoc {
  id: string;
  source: SourceType;
  department: Department;
  title: string;
  snippet: string;
  answerSnippet: string;
  body: string;
  tags: string[];
  author: string;
  lastUpdated: string; // ISO date
  url: string;
  /** "all" = every pilot user; otherwise a list of allowed emails — the permission-inheritance boundary. */
  access: "all" | string[];
}

export interface AnswerTemplate {
  keywords: string[];
  answer: string;
  docIds: string[];
}

export type ConnectorStatus = "connected" | "syncing" | "error" | "disconnected";

export interface Connector {
  id: SourceType;
  name: string;
  status: ConnectorStatus;
  lastSynced: string | null;
  itemCount: number;
  errorMessage?: string;
}

export type UserRole = "admin" | "member";

export interface PilotUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: Department;
  title: string;
  lastActive: string | null;
  avatarInitials: string;
}

export interface SearchResult {
  doc: KnowledgeDoc;
  score: number;
}

export interface FeedbackEntry {
  id: string;
  question: string;
  helpful: boolean;
  comment?: string;
  timestamp: string;
  userEmail: string;
}

export interface ConversationTurn {
  id: string;
  mode: "ask" | "search";
  query: string;
  timestamp: string;
  results: SearchResult[];
  answer: string | null;
  confident: boolean;
  confidenceScore: number;
  citedDocIds: string[];
  askedAsEmail: string;
}

export interface QuestionGroup {
  label: string;
  questions: string[];
}
