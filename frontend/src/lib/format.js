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
  open: { text: "Aktiv", className: "bg-emerald-100 text-emerald-700" },
  upcoming: { text: "Së shpejti", className: "bg-amber-100 text-amber-700" },
  closed: { text: "Mbyllur", className: "bg-slate-200 text-slate-600" },
};

export function percent(part, total) {
  if (!total) return 0;
  return Math.round((part / total) * 100);
}
