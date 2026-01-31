import { apiFetch } from "./api"; // adjust path if yours is ../api/api
// If your apiFetch is in ../api/api, use: import { apiFetch } from "./api";
// If your file structure is different, keep your existing import.

export function getMaterialsByCourse(courseId) {
  return apiFetch(`/courses/${courseId}/materials`);
}

export function createMaterial(courseId, payload) {
  return apiFetch(`/courses/${courseId}/materials`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function deleteMaterial(courseId, materialId) {
  return apiFetch(`/courses/${courseId}/materials/${materialId}`, {
    method: "DELETE",
  });
}
