import { FeedbackEntry } from "./types";

function csvEscape(value: string): string {
  // Text starting with these would run as a formula in Excel or Sheets.
  if (/^[=+\-@\t\r]/.test(value)) value = `'${value}`;
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function downloadFeedbackCsv(entries: FeedbackEntry[]) {
  const header = ["timestamp", "user", "question", "helpful", "comment"];
  const rows = entries.map((e) =>
    [e.timestamp, e.userEmail, e.question, e.helpful ? "yes" : "no", e.comment ?? ""].map(csvEscape).join(",")
  );
  const csv = [header.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `gkb-brain-feedback-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
