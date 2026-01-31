import { apiGet } from "./http";

export function getAllCourses() {
  return apiGet("/courses");
}
