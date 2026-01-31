import { useEffect, useMemo, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { isLoggedIn, isAdmin } from "../auth/auth";
import { enrollMe } from "../api/enrollments";
import { getMaterialsByCourse } from "../api/materials";
import { getAssignmentsByCourse } from "../api/assignments";
import { getMySubmission } from "../api/submissions";
import { apiFetch } from "../api/api";

function StatusBadge({ status }) {
  // status: "NOT_SUBMITTED" | "SUBMITTED" | "GRADED"
  const base = "text-xs font-bold px-3 py-1 rounded-full border";

  if (status === "GRADED") {
    return (
      <span className={`${base} bg-green-50 text-green-700 border-green-200`}>
        GRADED ✅
      </span>
    );
  }
  if (status === "SUBMITTED") {
    return (
      <span className={`${base} bg-blue-50 text-blue-700 border-blue-200`}>
        SUBMITTED 📩
      </span>
    );
  }
  return (
    <span className={`${base} bg-gray-100 text-gray-700 border-gray-200`}>
      NOT SUBMITTED
    </span>
  );
}

export default function CourseDetails() {
  const { id } = useParams();
  const courseId = Number(id);
  const navigate = useNavigate();

  const admin = useMemo(() => isAdmin(), []);
  const loggedIn = useMemo(() => isLoggedIn(), []);

  const [course, setCourse] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [assignments, setAssignments] = useState([]);

  // ✅ student submission status map: { [assignmentId]: submission|null }
  const [mySubmissions, setMySubmissions] = useState({});

  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  async function loadAll() {
    setLoading(true);
    setErr("");
    setMsg("");

    try {
      const c = await apiFetch(`/courses/${courseId}`);
      setCourse(c);

      const m = await getMaterialsByCourse(courseId);
      setMaterials(Array.isArray(m) ? m : []);

      let a = [];
      try {
        const fetched = await getAssignmentsByCourse(courseId);
        a = Array.isArray(fetched) ? fetched : [];
      } catch {
        a = [];
      }
      setAssignments(a);

      // ✅ For STUDENT: load submission status for each assignment
      if (loggedIn && !admin && a.length > 0) {
        const pairs = await Promise.all(
          a.map(async (as) => {
            try {
              const sub = await getMySubmission(as.id);
              return [as.id, sub || null];
            } catch {
              return [as.id, null];
            }
          })
        );

        const map = {};
        for (const [aid, sub] of pairs) map[aid] = sub;
        setMySubmissions(map);
      } else {
        setMySubmissions({});
      }
    } catch (e) {
      setErr(e?.message || "Failed to load course details");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!Number.isFinite(courseId)) return;
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  async function onEnroll() {
    setMsg("");
    setErr("");
    try {
      await enrollMe(courseId);
      setMsg("Enrolled successfully ✅");
    } catch (e) {
      setErr(e?.message || "Enroll failed");
    }
  }

  function assignmentStatus(aId) {
    const sub = mySubmissions[aId];
    if (!sub) return "NOT_SUBMITTED";
    if (sub.score != null) return "GRADED";
    return "SUBMITTED";
  }

  return (
    <div className="space-y-6">
      <div>
        <button
          onClick={() => navigate("/courses")}
          className="text-sm font-semibold text-indigo-600 hover:underline"
        >
          ← Back to Courses
        </button>
      </div>

      {loading && (
        <div className="rounded-xl bg-white p-6 shadow-sm border border-gray-200">
          Loading…
        </div>
      )}

      {err && (
        <div className="rounded-xl bg-red-50 p-4 text-red-700 border border-red-200">
          {err}
        </div>
      )}

      {!loading && course && (
        <>
          {msg && (
            <div className="rounded-xl bg-green-50 p-4 text-green-700 border border-green-200">
              {msg}
            </div>
          )}

          {/* Course Card */}
          <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-200">
            <h1 className="text-2xl font-bold text-gray-900">{course.title}</h1>
            <div className="mt-1 text-sm text-gray-600">
              <span className="font-semibold">Code:</span> {course.code} •{" "}
              <span className="font-semibold">Credits:</span> {course.credits}
            </div>

            {course.description && (
              <p className="mt-3 text-gray-700">{course.description}</p>
            )}

            <div className="mt-5 flex flex-wrap gap-3">
              {loggedIn && !admin && (
                <button
                  onClick={onEnroll}
                  className="inline-flex items-center justify-center rounded-lg bg-black px-5 py-2.5 text-sm font-semibold text-white hover:bg-zinc-900 transition"
                >
                  Enroll
                </button>
              )}

              <Link
                to={`/courses/${courseId}/assignments`}
                className="inline-flex items-center justify-center rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-900 hover:bg-gray-50 transition"
              >
                Assignments & Submit
              </Link>

              {admin && (
                <Link
                  to={`/courses/${courseId}/assignments/admin`}
                  className="inline-flex items-center justify-center rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-900 hover:bg-gray-50 transition"
                >
                  Admin: Manage Assignments
                </Link>
              )}
            </div>
          </div>

          {/* Materials */}
          <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Learning Materials</h2>
              <span className="text-xs font-semibold text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
                Materials access ✅
              </span>
            </div>

            {materials.length === 0 ? (
              <p className="mt-3 text-gray-600">No materials yet for this course.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {materials.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-xl border border-gray-200 p-4 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-gray-900">{m.title}</div>
                      <div className="mt-1 flex items-center gap-2 text-sm text-gray-600">
                        <span className="px-2 py-0.5 rounded-full bg-gray-100 text-xs font-semibold">
                          {m.type}
                        </span>
                        <span className="truncate">{m.url}</span>
                      </div>
                    </div>

                    <a
                      href={m.url}
                      target="_blank"
                      rel="noreferrer"
                      className="shrink-0 inline-flex items-center justify-center rounded-lg bg-black px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-900 transition"
                    >
                      Open →
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Assignments preview */}
          <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Assignments</h2>

              <Link
                to={`/courses/${courseId}/assignments`}
                className="text-sm font-semibold text-indigo-600 hover:underline"
              >
                View all →
              </Link>
            </div>

            {assignments.length === 0 ? (
              <p className="mt-3 text-gray-600">No assignments posted yet.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {assignments.map((a) => (
                  <div key={a.id} className="rounded-xl border border-gray-200 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-semibold text-gray-900">{a.title}</div>

                        {a.dueDate && (
                          <div className="text-sm text-gray-600 mt-1">
                            Due: {String(a.dueDate)}
                          </div>
                        )}

                        {a.description && (
                          <div className="text-sm text-gray-700 mt-2">{a.description}</div>
                        )}
                      </div>

                      {/* ✅ Student-only status badge */}
                      {loggedIn && !admin && (
                        <StatusBadge status={assignmentStatus(a.id)} />
                      )}
                    </div>

                    {/* ✅ Buttons */}
                    {loggedIn && !admin && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        <Link
                          to={`/assignments/${a.id}/submit`}
                          className="rounded-lg bg-black text-white font-semibold px-4 py-2 hover:bg-zinc-900 transition"
                        >
                          Submit / Update
                        </Link>
                      </div>
                    )}

                    {admin && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        <Link
                          to={`/admin/assignments/${a.id}/submissions`}
                          className="rounded-lg border border-gray-300 bg-white text-gray-900 font-semibold px-4 py-2 hover:bg-gray-50 transition"
                        >
                          View Submissions
                        </Link>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
