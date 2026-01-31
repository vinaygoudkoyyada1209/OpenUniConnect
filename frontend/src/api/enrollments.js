// src/api/enrollments.js
import { apiFetch } from "./api";

// STUDENT: enroll logged-in student to a course
export function enrollMe(courseId) {
  return apiFetch("/enrollments", {
    method: "POST",
    body: JSON.stringify({ courseId }),
  });
}

// STUDENT: get my enrollments
export function getMyEnrollments() {
  return apiFetch("/enrollments/my");
}

// STUDENT: drop an enrollment (if your backend supports it)
export function dropEnrollment(enrollmentId) {
  return apiFetch(`/enrollments/${enrollmentId}`, {
    method: "DELETE",
  });
}
