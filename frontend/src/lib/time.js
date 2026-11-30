// Koha relative ne shqip: "para 5 sekondash", "para 2 oresh" ...
export function timeAgo(date) {
  const s = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 1000));
  if (s < 10) return "tani";
  if (s < 60) return `para ${s} sekondash`;
  const m = Math.floor(s / 60);
  if (m < 60) return m === 1 ? "para 1 minute" : `para ${m} minutash`;
  const h = Math.floor(m / 60);
  if (h < 24) return h === 1 ? "para 1 ore" : `para ${h} orësh`;
  const d = Math.floor(h / 24);
  return d === 1 ? "dje" : `para ${d} ditësh`;
}

// Ndan nje kohezgjatje ne dite, ore, minuta, sekonda
export function splitDuration(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

// Version i shkurter per lista: "mbyllet pas 2 ditësh"
export function shortRemaining(end) {
  const { days, hours, minutes } = splitDuration(new Date(end).getTime() - Date.now());
  if (days > 1) return `${days} ditë`;
  if (days === 1) return `1 ditë e ${hours} orë`;
  if (hours > 0) return `${hours} orë`;
  return `${Math.max(minutes, 1)} minuta`;
}
