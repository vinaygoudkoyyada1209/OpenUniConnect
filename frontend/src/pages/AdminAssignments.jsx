import { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";

import { getAllCourses } from "../api/courses";
import { getAssignmentsByCourse, createAssignment } from "../api/assignments";
import { isAdmin } from "../auth/auth";

export default function AdminAssignments() {
  const params = useParams();
  const paramCourseId = params?.id ? Number(params.id) : null;

  const [courses, setCourses] = useState([]);
  const [courseId, setCourseId] = useState(paramCourseId || "");
  const [assignments, setAssignments] = useState([]);

  const [form, setForm] = useState({
    title: "",
    description: "",
    dueDate: "",
    totalPoints: "", // optional (not required)
  });

  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingAssignments, setLoadingAssignments] = useState(false);
  const [creating, setCreating] = useState(false);

  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  const selectedCourse = useMemo(
    () => courses.find((c) => String(c.id) === String(courseId)),
    [courses, courseId]
  );

  // Safety (should never show to students, but just in case)
  useEffect(() => {
    if (!isAdmin()) setError("Not authorized.");
  }, []);

  // Load courses (for dropdown)
  useEffect(() => {
    setLoadingCourses(true);
    setError("");

    getAllCourses()
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        setCourses(list);

        // If route has /courses/:id/assignments/admin, lock to that course
        if (paramCourseId) {
          setCourseId(paramCourseId);
        } else {
          // else default to first course if available
          if (list.length > 0 && !courseId) {
            setCourseId(list[0].id);
          }
        }
      })
      .catch((e) => setError(e?.message || "Failed to load courses"))
      .finally(() => setLoadingCourses(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load assignments whenever courseId changes
  useEffect(() => {
    if (!courseId) return;
    loadAssignments(courseId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  async function loadAssignments(cid) {
    setLoadingAssignments(true);
    setError("");
    setMsg("");

    try {
      const data = await getAssignmentsByCourse(cid);
      setAssignments(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e?.message || "Failed to load assignments");
      setAssignments([]);
    } finally {
      setLoadingAssignments(false);
    }
  }

  async function onCreate(e) {
    e.preventDefault();
    setError("");
    setMsg("");

    if (!courseId) return setError("Please select a course first.");
    if (!form.title.trim()) return setError("Title is required.");

    setCreating(true);
    try {
      await createAssignment(courseId, {
        title: form.title.trim(),
        description: form.description.trim(),
        dueDate: form.dueDate ? form.dueDate : null,
        totalPoints:
          form.totalPoints === "" ? null : Number(form.totalPoints),
      });

      setMsg("Assignment created ✅");
      setForm({ title: "", description: "", dueDate: "", totalPoints: "" });
      await loadAssignments(courseId);
    } catch (e2) {
      setError(e2?.message || "Failed to create assignment");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-3xl shadow p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold">Admin: Manage Assignments</h1>
            <p className="text-gray-600 mt-1">
              Create and manage assignments for a selected course.
            </p>
          </div>

          {/* Only show back link when coming from /courses/:id/... */}
          {paramCourseId && (
            <Link
              to={`/courses/${paramCourseId}`}
              className="text-sm font-semibold text-blue-700 hover:underline"
            >
              ← Back to Course
            </Link>
          )}
        </div>

        {/* Course selector */}
        <div className="mt-5">
          <label className="block text-sm font-semibold text-gray-700">
            Course
          </label>

          {loadingCourses ? (
            <div className="mt-2 text-gray-500">Loading courses...</div>
          ) : (
            <select
              className="mt-2 w-full md:w-[520px] border rounded-xl px-4 py-3"
              value={courseId}
              onChange={(e) => setCourseId(Number(e.target.value))}
              disabled={!!paramCourseId} // lock if course is in URL
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code ? `${c.code} - ` : ""}
                  {c.title || c.name || `Course #${c.id}`}
                </option>
              ))}
            </select>
          )}

          {selectedCourse && (
            <div className="mt-2 text-xs text-gray-500">
              Selected:{" "}
              <span className="font-semibold">
                {selectedCourse.title || selectedCourse.name}
              </span>
            </div>
          )}

          {(error || msg) && (
            <div className="mt-4 space-y-2">
              {error && (
                <div className="border border-red-200 bg-red-50 text-red-700 rounded-xl px-4 py-3">
                  {error}
                </div>
              )}
              {msg && (
                <div className="border border-green-200 bg-green-50 text-green-700 rounded-xl px-4 py-3">
                  {msg}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Create form */}
      <div className="bg-white rounded-3xl shadow p-6">
        <h2 className="text-lg font-bold">Create Assignment</h2>

        <form onSubmit={onCreate} className="mt-4 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700">
              Title
            </label>
            <input
              className="mt-2 w-full border rounded-xl px-4 py-3"
              placeholder="Week 1 Quiz"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700">
              Description
            </label>
            <textarea
              className="mt-2 w-full border rounded-xl px-4 py-3 min-h-[140px]"
              placeholder="Paste the questions + submission instructions..."
              value={form.description}
              onChange={(e) =>
                setForm((p) => ({ ...p, description: e.target.value }))
              }
            />
            <p className="text-xs text-gray-500 mt-2">
              Tip: Use line breaks. The list preview will show a clean 2-line
              summary.
            </p>
          </div>

          <div className="flex flex-col md:flex-row gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700">
                Due Date (optional)
              </label>
              <input
                type="date"
                className="mt-2 w-full md:w-[260px] border rounded-xl px-4 py-3"
                value={form.dueDate}
                onChange={(e) =>
                  setForm((p) => ({ ...p, dueDate: e.target.value }))
                }
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700">
                Total Points (optional)
              </label>
              <input
                type="number"
                min="0"
                className="mt-2 w-full md:w-[260px] border rounded-xl px-4 py-3"
                placeholder="100"
                value={form.totalPoints}
                onChange={(e) =>
                  setForm((p) => ({ ...p, totalPoints: e.target.value }))
                }
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              className="px-6 py-3 rounded-xl bg-black text-white font-semibold hover:bg-gray-900 disabled:opacity-50"
              disabled={creating || !courseId}
            >
              {creating ? "Creating..." : "Create"}
            </button>
            <p className="text-sm text-gray-500">
              This will appear immediately for students.
            </p>
          </div>
        </form>
      </div>

      {/* List */}
      <div className="bg-white rounded-3xl shadow p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold">Assignments</h2>
            <p className="text-sm text-gray-500 mt-1">
              A clean preview is shown here. Full text is visible to students
              inside the assignment view.
            </p>
          </div>

          <button
            className="text-sm font-semibold text-blue-700 hover:underline disabled:opacity-50"
            onClick={() => courseId && loadAssignments(courseId)}
            disabled={loadingAssignments || !courseId}
          >
            Refresh
          </button>
        </div>

        <div className="mt-5">
          {loadingAssignments ? (
            <div className="text-gray-500">Loading...</div>
          ) : assignments.length === 0 ? (
            <div className="text-gray-500">No assignments yet.</div>
          ) : (
            <div className="space-y-3">
              {assignments.map((a) => (
                <div
                  key={a.id}
                  className="border rounded-2xl p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4 hover:shadow-md transition"
                >
                  {/* Left */}
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-gray-900">
                      {a.title || `Assignment #${a.id}`}
                    </h3>

                    {a.description && (
                      <p className="text-gray-600 text-sm mt-1 whitespace-pre-wrap line-clamp-2">
                        {a.description}
                      </p>
                    )}

                    <div className="mt-2 text-xs text-gray-400">
                      ID: {a.id}
                      {a.totalPoints != null ? ` • Points: ${a.totalPoints}` : ""}
                    </div>
                  </div>

                  {/* Right */}
                  <div className="flex flex-col md:items-end gap-3">
                    <span className="text-xs font-semibold px-3 py-1 rounded-full bg-gray-100 text-gray-700">
                      {a.dueDate ? `Due: ${a.dueDate}` : "No Due Date"}
                    </span>

                    <Link
                      to={`/assignments/${a.id}/submissions`}
                      className="px-4 py-2 rounded-xl bg-black text-white text-sm font-semibold hover:bg-gray-900"
                    >
                      View Submissions →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
