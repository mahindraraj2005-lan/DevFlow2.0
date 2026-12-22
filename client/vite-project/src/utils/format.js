export const PRIORITY_OPTIONS = ["Low", "Medium", "High", "Critical"];
export const PROJECT_STATUS_OPTIONS = ["Active", "In Progress", "Completed", "On Hold"];
export const ISSUE_STATUS_OPTIONS = ["Open", "In Progress", "Resolved"];
export const DEPLOY_STAGES = ["Development", "Testing", "Staging", "Production"];
export const SERVICE_STATUS_OPTIONS = ["Healthy", "Warning", "Down"];

export const PRIORITY_RANK = { Critical: 4, High: 3, Medium: 2, Low: 1 };

export const PRIORITY_BADGE = {
  Critical: "badge-red",
  High: "badge-amber",
  Medium: "badge-navy",
  Low: "badge-green",
};

export const PROJECT_STATUS_BADGE = {
  Active: "badge-gold",
  "In Progress": "badge-navy",
  Completed: "badge-green",
  "On Hold": "badge-muted",
};

export const ISSUE_STATUS_BADGE = {
  Open: "badge-red",
  "In Progress": "badge-amber",
  Resolved: "badge-green",
};

export const SERVICE_STATUS_BADGE = {
  Healthy: "badge-green",
  Warning: "badge-amber",
  Down: "badge-red",
};

export function timeAgo(dateInput) {
  if (!dateInput) return "—";
  const ts = new Date(dateInput).getTime();
  if (Number.isNaN(ts)) return "—";
  const mins = Math.floor((Date.now() - ts) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(ts).toLocaleDateString();
}

export function formatShortDate(dateInput) {
  if (!dateInput) return "—";
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function downloadFile(filename, content, mimeType = "application/json") {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
