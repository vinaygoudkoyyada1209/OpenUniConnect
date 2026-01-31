import { getAuthHeader } from "../auth/auth";

export const BASE_URL = "http://localhost:8081";

export async function apiFetch(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}), // only when sending body
      ...getAuthHeader(),
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `Request failed (${res.status})`);
  }

  // Handle empty response bodies safely
  const text = await res.text().catch(() => "");
  if (!text) return null;

  // If JSON, parse it. If not, return text.
  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      return JSON.parse(text);
    } catch {
      // fallback if backend lies about content-type
      return text;
    }
  }

  return text;
}
