import { apiFetch } from "./api";

export function submitAssignment({ assignmentId, content, attachmentUrl }) {
  return apiFetch("/submissions", {
    method: "POST",
    body: JSON.stringify({ assignmentId, content, attachmentUrl }),
  });
}

export function getMySubmission(assignmentId) {
  return apiFetch(`/submissions/me/assignment/${assignmentId}`);
}

export function getSubmissionsForAssignment(assignmentId) {
  return apiFetch(`/submissions/assignment/${assignmentId}`);
}

export function gradeSubmission(submissionId, { score, feedback }) {
  return apiFetch(`/submissions/${submissionId}/grade`, {
    method: "PUT",
    body: JSON.stringify({ score, feedback }),
  });
}
