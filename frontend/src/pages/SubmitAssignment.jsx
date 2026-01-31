import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { isLoggedIn } from "../auth/auth";
import { getMySubmission, submitAssignment } from "../api/submissions";

export default function SubmitAssignment() {
  const { assignmentId } = useParams();
  const aid = Number(assignmentId);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [existing, setExisting] = useState(null);

  const [content, setContent] = useState("");
  const [attachmentUrl, setAttachmentUrl] = useState("");
  const [saving, setSaving] = useState(false);

  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!isLoggedIn()) {
      navigate("/login");
      return;
    }

    setLoading(true);
    setErr("");
    setMsg("");

    getMySubmission(aid)
      .then((data) => {
        setExisting(data || null);
        setContent(data?.content || "");
        setAttachmentUrl(data?.attachmentUrl || "");
      })
      .catch(() => {
        // no submission yet -> ignore
      })
      .finally(() => setLoading(false));
  }, [aid, navigate]);

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");
    setMsg("");
    setSaving(true);

    try {
      const saved = await submitAssignment({
        assignmentId: aid,
        content,
        attachmentUrl,
      });

      setExisting(saved);
      setMsg("✅ Submission saved!");
    } catch (e2) {
      setErr(e2?.message || "Failed to submit.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto p-6 text-white">
        <div className="bg-black rounded-3xl p-8 shadow-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-6 text-white">
      <div className="bg-black rounded-3xl p-8 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <h1 className="text-3xl font-extrabold">Submit Assignment</h1>

          <button
            onClick={() => navigate(-1)}
            className="rounded-2xl bg-white/10 text-white font-bold px-5 py-2 hover:bg-white/15"
          >
            Back
          </button>
        </div>

        <div className="mt-4 rounded-2xl bg-white/5 p-4">
          {existing ? (
            <>
              <p className="text-white/80">
                <span className="font-semibold">Status:</span> Submitted
              </p>

              {existing?.score != null && (
                <p className="mt-2">
                  <span className="font-semibold">Score:</span> {existing.score}
                </p>
              )}

              {existing?.feedback && (
                <p className="mt-2 text-white/80">
                  <span className="font-semibold">Feedback:</span> {existing.feedback}
                </p>
              )}
            </>
          ) : (
            <p className="text-white/70">No submission yet. Submit below.</p>
          )}
        </div>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-white/80 mb-2">Submission Text</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={8}
              className="w-full rounded-2xl bg-white/10 p-4 outline-none"
              placeholder="Type your answer here..."
            />
          </div>

          <div>
            <label className="block text-white/80 mb-2">Attachment URL (optional)</label>
            <input
              value={attachmentUrl}
              onChange={(e) => setAttachmentUrl(e.target.value)}
              className="w-full rounded-2xl bg-white/10 p-4 outline-none"
              placeholder="https://drive.google.com/..."
            />
          </div>

          {err && <p className="text-red-300">{err}</p>}
          {msg && <p className="text-green-300">{msg}</p>}

          <button
            disabled={saving}
            className="w-full rounded-2xl bg-white text-black font-bold py-3 hover:opacity-90 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Submission"}
          </button>
        </form>
      </div>
    </div>
  );
}
