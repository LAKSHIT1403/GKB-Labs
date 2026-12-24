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

/** A document as sent to the browser. Access lists stay on the server. */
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
  /** The viewer can no longer see the sources, so the stored answer is withheld. */
  unavailable: boolean;
}

export interface QuestionGroup {
  label: string;
  questions: string[];
}

export type LogLevel = "info" | "warn" | "error";

export interface ActivityLog {
  id: string;
  timestamp: string;
  level: LogLevel;
  actorEmail: string | null;
  action: string;
  detail: string;
  durationMs: number | null;
}

export type StorageMode = "supabase" | "demo";

export interface DepartmentSummary {
  name: Department;
  description: string;
  count: number;
}

export interface SignedOutBootstrap {
  user: null;
  mode: StorageMode;
  demoUsers: PilotUser[];
}

export interface SignedInBootstrap {
  user: PilotUser;
  viewAs: PilotUser;
  mode: StorageMode;
  departments: DepartmentSummary[];
  visibleDocs: number;
  totalDocs: number;
  connectors: Connector[];
  turns: ConversationTurn[];
  savedTurns: ConversationTurn[];
  feedbackStats: { total: number; helpful: number };
  questionGroups: QuestionGroup[];
}

export type Bootstrap = SignedOutBootstrap | SignedInBootstrap;

export interface AdminData {
  users: (PilotUser & { visibleDocs: number })[];
  feedback: FeedbackEntry[];
  gaps: { id: string; query: string; askedAsEmail: string; timestamp: string }[];
  logs: ActivityLog[];
}
