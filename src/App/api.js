export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export const readToken = () => localStorage.getItem("token");

export async function apiRequest(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.body instanceof FormData) {
    delete headers["Content-Type"];
  } else if (!headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }
  const token = readToken();

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Request failed.");
  }

  return data;
}
