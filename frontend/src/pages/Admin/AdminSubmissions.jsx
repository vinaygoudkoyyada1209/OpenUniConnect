import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { isAdmin } from "../../auth/auth";

import { getAllCourses } from "../../api/courses";
import { getAssignmentsByCourse } from "../../api/assignments";
import { getSubmissionsForAssignment } from "../../api/submissions";

export default function AdminSubmissions() {
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [courseId, setCourseId] = useState("");
  const [assignments, setAssignments] = useState([]);
  const [assignmentId, setAssignmentId] = useState("");

  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingAssignments, setLoadingAssignments] = useState(false);
  const [loadingSubs, setLoadingSubs] = useState(false);

  const [err, setErr] = useState("");

  useEffect(() => {
    if (!isAdmin()) {
      navigate("/");
      return;
    }

    setLoading(true);
    setErr("");

    getAllCourses()
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        setCourses(list);

        if (list.length > 0) {
          setCourseId(String(list[0].id));
        }
      })
      .catch((e) => setErr(e?.message || "Failed to load courses"))
      .finally(() => setLoading(false));
  }, [navigate]);

  useEffect(() => {
    if (!courseId) {
      setAssignments([]);
      setAssignmentId("");
      setSubmissions([]);
      return;
    }

    setLoadingAssignments(true);
    setErr("");
    setAssignments([]);
    setAssignmentId("");
    setSubmissions([]);

    getAssignmentsByCourse(Number(courseId))
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        setAssignments(list);

        if (list.length > 0) {
          setAssignmentId(String(list[0].id));
        }
      })
      .catch((e) => setErr(e?.message || "Failed to load assignments"))
      .finally(() => setLoadingAssignments(false));
  }, [courseId]);

  async function refreshSubmissions() {
    if (!assignmentId) return;

    setLoadingSubs(true);
    setErr("");

    try {
      const data = await getSubmissionsForAssignment(Number(assignmentId));
      setSubmissions(Array.isArray(data) ? data : []);
    } catch (e) {
      setErr(e?.message || "Failed to load submissions");
      setSubmissions([]);
    } finally {
      setLoadingSubs(false);
    }
  }

  useEffect(() => {
    if (assignmentId) refreshSubmissions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assignmentId]);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold">Admin: Submission History</h1>
          <p className="mt-2 text-gray-600">
            Pick a course and assignment to review student submissions.
          </p>
        </div>

        <Link
          to="/admin"
          className="text-sm font-semibold text-indigo-600 hover:underline"
        >
          ← Back to Admin Panel
        </Link>
      </div>

      {err && (
        <div className="rounded-xl bg-red-50 p-4 text-red-700 border border-red-200">
          {err}
        </div>
      )}

      <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-200">
        {loading ? (
          <div>Loading…</div>
        ) : (
          <>
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">
                Course
              </label>
              <select
                value={courseId}
                onChange={(e) => setCourseId(e.target.value)}
                className="w-full max-w-xl rounded-xl border border-gray-300 px-4 py-3"
              >
                {courses.map((c) => (
                  <option key={c.id} value={String(c.id)}>
                    {c.code} - {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-6 space-y-2">
              <label className="block text-sm font-semibold text-gray-700">
                Assignment
              </label>

              {loadingAssignments ? (
                <div className="text-gray-600">Loading assignments…</div>
              ) : assignments.length === 0 ? (
                <div className="text-gray-600">No assignments for this course.</div>
              ) : (
                <select
                  value={assignmentId}
                  onChange={(e) => setAssignmentId(e.target.value)}
                  className="w-full max-w-xl rounded-xl border border-gray-300 px-4 py-3"
                >
                  {assignments.map((a) => (
                    <option key={a.id} value={String(a.id)}>
                      {a.title}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={refreshSubmissions}
                disabled={!assignmentId || loadingSubs}
                className="rounded-xl bg-black px-6 py-3 text-white font-semibold hover:bg-zinc-900 disabled:opacity-60"
              >
                {loadingSubs ? "Refreshing..." : "Refresh Submissions"}
              </button>

              {assignmentId && (
                <Link
                  to={`/admin/assignments/${assignmentId}/submissions`}
                  className="rounded-xl border border-gray-300 bg-white px-6 py-3 text-gray-900 font-semibold hover:bg-gray-50"
                >
                  Open full page for this assignment →
                </Link>
              )}
            </div>
          </>
        )}
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-200">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">Submissions</h2>
          <span className="text-sm text-gray-600">{submissions.length} total</span>
        </div>

        {loadingSubs ? (
          <p className="mt-3 text-gray-600">Loading submissions…</p>
        ) : submissions.length === 0 ? (
          <p className="mt-3 text-gray-600">No submissions yet.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {submissions.map((s) => (
              <div key={s.id} className="rounded-xl border border-gray-200 p-4">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                  <div>
                    <div className="font-semibold text-gray-900">{s.studentEmail}</div>
                    <div className="text-sm text-gray-600">
                      Submitted: {s.submittedAt || "—"}
                    </div>
                  </div>

                  <div className="text-sm">
                    <span className="font-semibold">Score:</span>{" "}
                    {s.score != null ? s.score : "Not graded"}
                  </div>
                </div>

                {s.content && (
                  <div className="mt-3 text-gray-700 whitespace-pre-wrap">{s.content}</div>
                )}

                {s.attachmentUrl && (
                  <a
                    className="mt-2 inline-block text-indigo-600 font-semibold hover:underline"
                    href={s.attachmentUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open attachment →
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
