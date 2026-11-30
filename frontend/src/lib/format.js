export function shortAddress(address) {
  if (!address) return "";
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

export function formatDate(value) {
  return new Date(value).toLocaleString("sq-AL", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Statusi i votimit sipas dates
export function ballotStatus(start, end) {
  const now = Date.now();
  if (now < new Date(start).getTime()) return "upcoming";
  if (now > new Date(end).getTime()) return "closed";
  return "open";
}

export const STATUS_LABELS = {
  open: { text: "I hapur", className: "text-emerald-800", dot: "bg-emerald-600" },
  upcoming: { text: "Hapet së shpejti", className: "text-ink/80", dot: "bg-accent-400" },
  closed: { text: "I mbyllur", className: "text-ink/60", dot: "bg-ink/30" },
};

export function percent(part, total) {
  if (!total) return 0;
  return Math.round((part / total) * 100);
}
