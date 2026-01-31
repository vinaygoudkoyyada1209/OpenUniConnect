import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getSubmissionsForAssignment, gradeSubmission } from "../api/submissions";
import { isAdmin } from "../auth/auth";

export default function AdminGradeSubmissions() {
  const { assignmentId } = useParams();
  const aid = Number(assignmentId);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [subs, setSubs] = useState([]);
  const [err, setErr] = useState("");

  // track inline edits per submission id
  const [editing, setEditing] = useState({}); // { [id]: { score: "", feedback: "", saving: false } }

  useEffect(() => {
    if (!isAdmin()) {
      navigate("/");
      return;
    }

    setLoading(true);
    getSubmissionsForAssignment(aid)
      .then((data) => setSubs(Array.isArray(data) ? data : []))
      .catch((e) => setErr(e?.message || "Failed to load submissions"))
      .finally(() => setLoading(false));
  }, [aid, navigate]);

  function startEdit(s) {
    setEditing((prev) => ({
      ...prev,
      [s.id]: {
        score: s.score ?? "",
        feedback: s.feedback ?? "",
        saving: false,
      },
    }));
  }

  function stopEdit(id) {
    setEditing((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  }

  async function saveGrade(id) {
    const row = editing[id];
    if (!row) return;

    const scoreNum = Number(row.score);
    if (Number.isNaN(scoreNum)) {
      alert("Score must be a number");
      return;
    }

    setEditing((prev) => ({ ...prev, [id]: { ...prev[id], saving: true } }));

    try {
      const updated = await gradeSubmission(id, {
        score: scoreNum,
        feedback: row.feedback,
      });

      setSubs((prev) => prev.map((s) => (s.id === id ? updated : s)));
      stopEdit(id);
    } catch (e) {
      alert(e?.message || "Failed to grade");
      setEditing((prev) => ({ ...prev, [id]: { ...prev[id], saving: false } }));
    }
  }

  if (loading) return <div className="p-6 text-white">Loading...</div>;

  return (
    <div className="max-w-5xl mx-auto p-6 text-white">
      <div className="bg-black rounded-3xl p-8 shadow-xl">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-3xl font-extrabold">Grade Submissions</h1>
          <button
            onClick={() => navigate(-1)}
            className="rounded-2xl bg-white/10 text-white font-bold px-5 py-2 hover:bg-white/15"
          >
            Back
          </button>
        </div>

        {err && <p className="text-red-300 mt-3">{err}</p>}

        <div className="mt-6 space-y-4">
          {subs.length === 0 ? (
            <p className="text-white/70">No submissions yet.</p>
          ) : (
            subs.map((s) => {
              const isEditing = !!editing[s.id];
              const row = editing[s.id];

              return (
                <div key={s.id} className="rounded-2xl bg-white/5 p-4">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                    <div>
                      <p className="font-semibold">Student: {s.studentEmail}</p>
                      <p className="text-white/70 text-sm">
                        Submitted: {s.submittedAt || "—"}
                      </p>
                      <p className="text-white/70 text-sm">
                        Status:{" "}
                        {s.score != null ? (
                          <span className="text-green-300 font-semibold">GRADED</span>
                        ) : (
                          <span className="text-yellow-300 font-semibold">NOT GRADED</span>
                        )}
                      </p>
                    </div>

                    {!isEditing ? (
                      <div className="flex items-center gap-3">
                        <div className="text-sm">
                          <p>
                            <span className="font-semibold">Score:</span>{" "}
                            {s.score != null ? s.score : "—"}
                          </p>
                          {s.feedback && (
                            <p className="text-white/70">
                              <span className="font-semibold">Feedback:</span> {s.feedback}
                            </p>
                          )}
                        </div>

                        <button
                          onClick={() => startEdit(s)}
                          className="rounded-2xl bg-white text-black font-bold px-5 py-2 hover:opacity-90"
                        >
                          {s.score != null ? "Edit Grade" : "Grade"}
                        </button>
                      </div>
                    ) : (
                      <div className="w-full md:w-[420px] rounded-2xl bg-white/10 p-4">
                        <div className="flex gap-3">
                          <div className="flex-1">
                            <label className="block text-xs font-bold text-white/80 mb-1">
                              Score
                            </label>
                            <input
                              value={row.score}
                              onChange={(e) =>
                                setEditing((prev) => ({
                                  ...prev,
                                  [s.id]: { ...prev[s.id], score: e.target.value },
                                }))
                              }
                              className="w-full rounded-xl bg-black/40 p-3 outline-none"
                              placeholder="e.g. 95"
                            />
                          </div>
                        </div>

                        <div className="mt-3">
                          <label className="block text-xs font-bold text-white/80 mb-1">
                            Feedback
                          </label>
                          <textarea
                            value={row.feedback}
                            onChange={(e) =>
                              setEditing((prev) => ({
                                ...prev,
                                [s.id]: { ...prev[s.id], feedback: e.target.value },
                              }))
                            }
                            rows={3}
                            className="w-full rounded-xl bg-black/40 p-3 outline-none"
                            placeholder="Type feedback..."
                          />
                        </div>

                        <div className="mt-3 flex gap-2">
                          <button
                            disabled={row.saving}
                            onClick={() => saveGrade(s.id)}
                            className="flex-1 rounded-xl bg-white text-black font-bold py-2 hover:opacity-90 disabled:opacity-60"
                          >
                            {row.saving ? "Saving..." : "Save"}
                          </button>
                          <button
                            disabled={row.saving}
                            onClick={() => stopEdit(s.id)}
                            className="flex-1 rounded-xl bg-white/10 text-white font-bold py-2 hover:bg-white/15 disabled:opacity-60"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {s.content && (
                    <div className="mt-3 text-white/80 whitespace-pre-wrap">
                      {s.content}
                    </div>
                  )}

                  {s.attachmentUrl && (
                    <a
                      className="mt-2 inline-block text-white underline"
                      href={s.attachmentUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open attachment
                    </a>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
