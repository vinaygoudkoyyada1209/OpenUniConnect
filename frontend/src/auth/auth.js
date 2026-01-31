// src/auth/auth.js

import { BASE_URL } from "../api/api";

const AUTH_KEY = "openuni_auth";

/* ✅ Notify React Navbar + App when login/logout happens */
function notifyAuthChanged() {
  window.dispatchEvent(new Event("auth_changed"));
}

/* ✅ Safe JSON read */
function safeJsonParse(raw) {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/* ✅ Normalize usernames */
function normalizeUsername(u) {
  return (u || "").trim().toLowerCase();
}

/* ✅ Convert Spring Authorities → Role */
function roleFromAuthorities(authorities) {
  if (!Array.isArray(authorities)) return null;

  const roles = authorities
    .map((a) => {
      // backend may return:
      // {authority:"ROLE_ADMIN"} OR "ROLE_ADMIN"
      if (typeof a === "string") return a;
      if (a && typeof a === "object") return a.authority;
      return null;
    })
    .filter(Boolean);

  // Priority order
  if (roles.includes("ROLE_ADMIN")) return "ADMIN";
  if (roles.includes("ROLE_FACULTY")) return "FACULTY";
  if (roles.includes("ROLE_STUDENT")) return "STUDENT";

  return null;
}

/* ✅ Build Authorization header */
function getAuthHeaderFrom(auth) {
  if (!auth?.token) return {};
  return { Authorization: `Basic ${auth.token}` };
}

/* ✅ Fetch logged-in user info from backend */
async function fetchMe(auth) {
  const res = await fetch(`${BASE_URL}/auth/me`, {
    method: "GET",
    headers: {
      ...getAuthHeaderFrom(auth),
    },
  });

  if (!res.ok) {
    throw new Error("Unable to verify login (invalid credentials)");
  }

  return res.json();
}

/* ============================================================
   ✅ LOGIN (Async)
   - Saves Basic token
   - Calls /auth/me to get role properly
   ============================================================ */
export async function login(username, password) {
  const u = normalizeUsername(username);
  const token = btoa(`${u}:${password}`);

  // Temporary auth saved first
  const auth = {
    username: u,
    token,
    role: null,
    authorities: [],
  };

  localStorage.setItem(AUTH_KEY, JSON.stringify(auth));

  try {
    // ✅ Verify credentials + get authorities
    const me = await fetchMe(auth);

    const authorities = me?.authorities || [];
    const role = roleFromAuthorities(authorities);

    const fullAuth = {
      username: u,
      token,
      role: role || "STUDENT",
      authorities,
    };

    localStorage.setItem(AUTH_KEY, JSON.stringify(fullAuth));

    notifyAuthChanged();
    return fullAuth;
  } catch (err) {
    // Remove fake login if backend rejects
    localStorage.removeItem(AUTH_KEY);
    notifyAuthChanged();
    throw err;
  }
}

/* ✅ LOGOUT */
export function logout() {
  localStorage.removeItem(AUTH_KEY);
  notifyAuthChanged();
}

/* ✅ Get auth from storage */
export function getAuth() {
  const raw = localStorage.getItem(AUTH_KEY);
  if (!raw) return null;
  return safeJsonParse(raw);
}

/* ✅ Logged in? */
export function isLoggedIn() {
  const auth = getAuth();
  return !!(auth?.username && auth?.token);
}

/* ✅ Auth header for apiFetch */
export function getAuthHeader() {
  const auth = getAuth();
  return getAuthHeaderFrom(auth);
}

/* ✅ Role helpers */
export function getRole() {
  return getAuth()?.role || null;
}

export function isAdmin() {
  return getRole() === "ADMIN";
}

export function isFaculty() {
  return getRole() === "FACULTY";
}

export function isStudent() {
  return getRole() === "STUDENT";
}

/* ✅ Optional refresh after reload */
export async function refreshMe() {
  const auth = getAuth();
  if (!auth?.token) return null;

  const me = await fetchMe(auth);

  const authorities = me?.authorities || [];
  const role = roleFromAuthorities(authorities);

  const updated = {
    ...auth,
    role: role || auth.role,
    authorities,
  };

  localStorage.setItem(AUTH_KEY, JSON.stringify(updated));
  notifyAuthChanged();
  return updated;
}
