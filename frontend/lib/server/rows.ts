import type { ConnectorStatus, Department, LogLevel, SourceType, UserRole } from "../types";

/** Row shapes. These mirror supabase/schema.sql one to one. */

export interface DepartmentRow { name: Department; description: string; position: number }
export interface UserRow {
  id: string; name: string; email: string; role: UserRole; department: Department;
  title: string; avatar_initials: string; last_active_at: string | null;
}
export interface ConnectorRow {
  id: SourceType; name: string; status: ConnectorStatus; last_synced_at: string | null; error_message: string | null;
}
export interface DocumentRow {
  id: string; source: SourceType; department: Department; title: string; snippet: string; answer_snippet: string;
  body: string; tags: string[]; author: string; last_updated: string; url: string; is_public: boolean;
}
export interface AccessRow { document_id: string; user_email: string }
export interface TemplateRow { id: string; keywords: string[]; answer: string; source_ids: string[]; position: number }
export interface QuestionRow { id: string; group_label: string; question: string; position: number }
export interface SessionRow { token_hash: string; user_email: string; view_as_email: string; expires_at: string }
export interface QueryRow {
  id: string; user_email: string; asked_as_email: string; mode: "ask" | "search"; query: string;
  answer: string | null; confident: boolean; confidence_score: number; cited_doc_ids: string[];
  results: { id: string; score: number }[]; hidden_at: string | null; created_at: string;
}
export interface SavedRow { user_email: string; query_id: string; created_at: string }
export interface FeedbackRow {
  id: string; query_id: string; user_email: string; question: string; helpful: boolean;
  comment: string | null; created_at: string;
}
export interface LogRow {
  id: string; occurred_at: string; level: LogLevel; actor_email: string | null;
  action: string; detail: string; duration_ms: number | null;
}
