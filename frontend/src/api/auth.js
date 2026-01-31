import { apiFetch } from "./api";

export function registerFaculty({ name, email, password }) {
  return apiFetch("/auth/register/faculty", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });
}
