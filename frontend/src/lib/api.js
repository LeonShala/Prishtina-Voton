const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, { method = "GET", body, auth } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    headers["x-signature"] = auth.signature;
    headers["x-timestamp"] = String(auth.timestamp);
  }

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Serveri nuk përgjigjet. A është ndezur backend-i?");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Gabim ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  neighborhoods: () => request("/neighborhoods"),

  register: (data) => request("/residents", { method: "POST", body: data }),
  residentByWallet: (address) => request(`/residents/wallet/${address}`),
  residents: (status, auth) => request(`/residents${status ? `?status=${status}` : ""}`, { auth }),
  updateResident: (id, data, auth) => request(`/residents/${id}`, { method: "PATCH", body: data, auth }),

  ballots: () => request("/ballots"),
  ballot: (chainId) => request(`/ballots/${chainId}`),
  createBallot: (data, auth) => request("/ballots", { method: "POST", body: data, auth }),
};

// I njejti mesazh si ne backend/middleware/requireOfficial.js
export function officialMessage(timestamp) {
  return `Prishtina Voton - hyrja e zyrtarit\n${timestamp}`;
}
