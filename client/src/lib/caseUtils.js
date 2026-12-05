const DAY = 86400000;

export const addDays = (iso, n) => new Date(new Date(iso).getTime() + n * DAY).toISOString();

export function fmtDate(iso) {
  if (!iso) return "-";
  return new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

// Deadline = one month after the complaint was sent. Only for cases with status "Sent".
export function deadlineInfo(c) {
  if (c.status !== "Sent" || !c.sentAt) return null;
  const due = addDays(c.sentAt, 30);
  const days = Math.ceil((new Date(due).getTime() - Date.now()) / DAY);
  return { due, days };
}