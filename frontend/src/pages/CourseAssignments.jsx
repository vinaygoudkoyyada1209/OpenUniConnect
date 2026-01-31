import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { isLoggedIn, isAdmin } from "../auth/auth";
import { getAssignmentsByCourse } from "../api/assignments";
import { submitAssignment } from "../api/submissions";

function formatDue(dueDate) {
  if (!dueDate) return null;
  const d = new Date(`${dueDate}T00:00:00`);
  if (Number.isNaN(d.getTime())) return String(dueDate);
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function pointsLabel(a) {
  const pts = a?.totalPoints ?? a?.points ?? null;
  if (pts === null || pts === undefined || pts === "") return null;
  return `${pts} pts`;
}

export default function CourseAssignments() {
  const { id } = useParams();
  const courseId = Number(id);
  const navigate = useNavigate();

  // ✅ do NOT memoize: this keeps page consistent with login/logout changes
  const loggedIn = isLoggedIn();
  const admin = isAdmin();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [assignments, setAssignments] = useState([]);

  const [openId, setOpenId] = useState(null);

  const [contentById, setContentById] = useState({});
  const [linkById, setLinkById] = useState({});
  const [msgById, setMsgById] = useState({});
  const [errById, setErrById] = useState({});
  const [submittingId, setSubmittingId] = useState(null);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const data = await getAssignmentsByCourse(courseId);
      setAssignments(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e?.message || "Failed to load assignments");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!Number.isFinite(courseId)) return;
    setOpenId(null); // ✅ reset panel when switching course
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  function toggleOpen(assignmentId) {
    setMsgById((m) => ({ ...m, [assignmentId]: "" }));
    setErrById((m) => ({ ...m, [assignmentId]: "" }));
    setOpenId((cur) => (cur === assignmentId ? null : assignmentId));
  }

  async function onSubmit(assignmentId) {
    setMsgById((m) => ({ ...m, [assignmentId]: "" }));
    setErrById((m) => ({ ...m, [assignmentId]: "" }));

    const content = (contentById[assignmentId] || "").trim();
    const link = (linkById[assignmentId] || "").trim();

    if (!content) {
      setErrById((m) => ({
        ...m,
        [assignmentId]: "Please enter your submission text.",
      }));
      return;
    }

    try {
      setSubmittingId(assignmentId);

      await submitAssignment({
        assignmentId,
        content,
        link: link || null,
      });

      setMsgById((m) => ({ ...m, [assignmentId]: "Submitted successfully ✅" }));
      setContentById((c) => ({ ...c, [assignmentId]: "" }));
      setLinkById((l) => ({ ...l, [assignmentId]: "" }));

      // ✅ premium feel: close after a moment
      setTimeout(() => setOpenId(null), 1200);
    } catch (e) {
      setErrById((m) => ({
        ...m,
        [assignmentId]: e?.message || "Submit failed",
      }));
    } finally {
      setSubmittingId(null);
    }
  }

  const canSubmit = loggedIn && !admin;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(`/courses/${courseId}`)}
          className="text-sm font-semibold text-indigo-600 hover:underline"
        >
          ← Back to Course
        </button>

        {admin && (
          <Link
            to={`/courses/${courseId}/assignments/admin`}
            className="text-sm font-semibold text-gray-900 hover:underline"
          >
            Admin: Manage Assignments →
          </Link>
        )}
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-200">
        <h1 className="text-2xl font-extrabold text-gray-900">Assignments</h1>
        <p className="mt-1 text-gray-600">
          View assignments for this course and submit your work.
        </p>

        {!loggedIn && (
          <div className="mt-4 rounded-xl bg-yellow-50 p-4 text-yellow-800 border border-yellow-200">
            You’re not logged in. Login as a student to submit assignments.
          </div>
        )}

        {loggedIn && admin && (
          <div className="mt-4 rounded-xl bg-gray-50 p-4 text-gray-700 border border-gray-200">
            You are logged in as <span className="font-semibold">Admin</span>. Student
            submissions are disabled here.
          </div>
        )}
      </div>

      {loading && (
        <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-200">
          <div className="animate-pulse space-y-3">
            <div className="h-5 w-56 bg-gray-200 rounded" />
            <div className="h-4 w-full bg-gray-200 rounded" />
            <div className="h-4 w-2/3 bg-gray-200 rounded" />
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-red-700 border border-red-200">
          {error}
        </div>
      )}

      {!loading && !error && assignments.length === 0 && (
        <div className="rounded-2xl bg-white p-6 shadow-sm border border-gray-200 text-gray-700">
          <div className="font-semibold text-gray-900">No assignments yet</div>
          <p className="mt-1 text-gray-600">
            Check back later — your instructor hasn’t posted any assignments for this course.
          </p>
        </div>
      )}

      <div className="space-y-4">
        {assignments.map((a) => {
          const due = formatDue(a.dueDate);
          const pts = pointsLabel(a);
          const isOpen = openId === a.id;

          return (
            <div
              key={a.id}
              className="rounded-2xl bg-white p-6 shadow-sm border border-gray-200"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold text-gray-900">{a.title}</h2>

                    {pts && (
                      <span className="text-xs font-semibold text-gray-700 bg-gray-100 px-2.5 py-1 rounded-full">
                        {pts}
                      </span>
                    )}

                    {due && (
                      <span className="text-xs font-semibold text-gray-700 bg-gray-100 px-2.5 py-1 rounded-full">
                        Due: {due}
                      </span>
                    )}
                  </div>

                  {a.description && <p className="mt-2 text-gray-700">{a.description}</p>}
                </div>

                {canSubmit ? (
                  <button
                    onClick={() => toggleOpen(a.id)}
                    className="shrink-0 inline-flex items-center justify-center rounded-lg bg-black px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-900 transition"
                  >
                    {isOpen ? "Close" : "Submit"}
                  </button>
                ) : (
                  <span className="shrink-0 text-xs font-semibold text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
                    Assignment
                  </span>
                )}
              </div>

              {canSubmit && isOpen && (
                <div className="mt-5 border-t pt-5">
                  {msgById[a.id] && (
                    <div className="mb-3 rounded-xl bg-green-50 p-3 text-green-700 border border-green-200">
                      {msgById[a.id]}
                    </div>
                  )}

                  {errById[a.id] && (
                    <div className="mb-3 rounded-xl bg-red-50 p-3 text-red-700 border border-red-200">
                      {errById[a.id]}
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-3">
                    <div>
                      <label className="text-sm font-semibold text-gray-700">
                        Submission Text <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        className="mt-2 w-full rounded-xl border border-gray-300 p-3 outline-none focus:ring-2 focus:ring-black/10"
                        rows={5}
                        value={contentById[a.id] || ""}
                        onChange={(e) =>
                          setContentById((c) => ({ ...c, [a.id]: e.target.value }))
                        }
                        placeholder="Write your submission here…"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-semibold text-gray-700">
                        Optional Link (Google Drive / GitHub / etc.)
                      </label>
                      <input
                        className="mt-2 w-full rounded-xl border border-gray-300 p-3 outline-none focus:ring-2 focus:ring-black/10"
                        value={linkById[a.id] || ""}
                        onChange={(e) =>
                          setLinkById((l) => ({ ...l, [a.id]: e.target.value }))
                        }
                        placeholder="https://..."
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        onClick={() => onSubmit(a.id)}
                        disabled={submittingId === a.id}
                        className="inline-flex items-center justify-center rounded-lg bg-black px-5 py-2.5 text-sm font-semibold text-white hover:bg-zinc-900 transition disabled:opacity-60"
                      >
                        {submittingId === a.id ? "Submitting…" : "Submit Now"}
                      </button>

                      <button
                        onClick={() => toggleOpen(a.id)}
                        className="inline-flex items-center justify-center rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-900 hover:bg-gray-50 transition"
                      >
                        Cancel
                      </button>

                      <span className="text-sm text-gray-600">
                        Tip: paste a link if your work is in Google Drive or GitHub.
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
