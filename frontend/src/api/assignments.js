import { apiFetch } from "./api";

// ✅ list assignments for a course
export function getAssignmentsByCourse(courseId) {
  return apiFetch(`/assignments/course/${courseId}`);
}

// ✅ create assignment for a course (Admin)
export function createAssignment(courseId, payload) {
  return apiFetch(`/assignments/course/${courseId}`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// ✅ get one assignment by id
export function getAssignmentById(assignmentId) {
  return apiFetch(`/assignments/${assignmentId}`);
}
