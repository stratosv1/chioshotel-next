// Claude's scheduled tasks for the social posts. Claude has no address the site could read them
// from, so this list is kept by hand and must change when the tasks change.

export const CLAUDE_TASKS_AS_OF = "2026-12-31";

export const CLAUDE_WEEKLY = [{ when: "Κάθε Κυριακή, 10:26", what: "Ετοιμάζει τις 2 αναρτήσεις της επόμενης εβδομάδας για το ΟΚ σου" }];

/** One-time checks; each disappears from the dashboard once its time passes. */
export const CLAUDE_ONCE = [
  { at: "2026-12-31T09:15:00Z", what: "Ελέγχει ότι ανέβηκε η πρωτοχρονιάτικη ανάρτηση" },
  { at: "2027-01-02T17:30:00Z", what: "Ελέγχει ότι ανέβηκε το βίντεο στο TikTok" },
  { at: "2027-01-05T17:15:00Z", what: "Ελέγχει ότι ανέβηκε το quiz για τα Μεστά" },
  { at: "2027-01-07T09:15:00Z", what: "Ελέγχει ότι ανέβηκε η ερώτηση για τις παραλίες" },
];
