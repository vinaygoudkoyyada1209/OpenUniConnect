import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { registerFaculty } from "../../api/auth"; // ✅ create this api helper

function tabBtn() {
  return "px-6 py-3 rounded-2xl font-semibold bg-white/10 border border-white/20 hover:bg-white/20 transition";
}

export default function AdminDashboard() {
  const navigate = useNavigate();

  /* -----------------------------
     ✅ Faculty Form State
  ----------------------------- */
  const [facultyName, setFacultyName] = useState("");
  const [facultyEmail, setFacultyEmail] = useState("");
  const [facultyPassword, setFacultyPassword] = useState("");

  const [creating, setCreating] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleCreateFaculty(e) {
    e.preventDefault();
    setSuccessMsg("");
    setErrorMsg("");

    if (!facultyName || !facultyEmail || !facultyPassword) {
      setErrorMsg("Please fill all fields.");
      return;
    }

    try {
      setCreating(true);

      const res = await registerFaculty({
        name: facultyName,
        email: facultyEmail,
        password: facultyPassword,
      });

      setSuccessMsg(res?.message || "Faculty created successfully ✅");

      // reset form
      setFacultyName("");
      setFacultyEmail("");
      setFacultyPassword("");
    } catch (err) {
      setErrorMsg(err.message || "Failed to create faculty ❌");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="max-w-5xl mx-auto">
      {/* ✅ Dashboard Header */}
      <div className="bg-black text-white rounded-3xl p-10 shadow-xl">
        <h1 className="text-5xl font-extrabold tracking-tight">
          Admin Dashboard
        </h1>

        <p className="mt-4 text-white/70 text-lg leading-relaxed max-w-2xl">
          Manage course content with a clean workflow — upload materials, post
          assignments, and review student submissions efficiently.
        </p>

        {/* Tabs */}
        <div className="mt-8 flex flex-wrap gap-4">
          <button
            onClick={() => navigate("/admin/materials")}
            className={tabBtn()}
          >
            📚 Materials
          </button>

          <button
            onClick={() => navigate("/admin/assignments")}
            className={tabBtn()}
          >
            📝 Assignments
          </button>

          <button
            onClick={() => navigate("/admin/submissions")}
            className={tabBtn()}
          >
            ✅ Submissions
          </button>
        </div>

        <div className="mt-3 text-sm text-white/60">
          Tip: Use the dashboard below for the fastest demo workflow.
        </div>
      </div>

      {/* ===============================
          ✅ CREATE FACULTY SECTION
      =============================== */}
      <div className="mt-10 bg-white rounded-3xl shadow-md p-8 border border-gray-200">
        <h2 className="text-2xl font-bold text-gray-900">
          Create Faculty Account
        </h2>

        <p className="mt-2 text-gray-600 text-sm">
          Admin-only: Add new faculty members who can later manage teaching
          features.
        </p>

        <form
          onSubmit={handleCreateFaculty}
          className="mt-6 grid gap-4"
        >
          <div className="grid md:grid-cols-3 gap-4">
            <input
              placeholder="Faculty Name"
              value={facultyName}
              onChange={(e) => setFacultyName(e.target.value)}
              className="px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-black outline-none"
            />

            <input
              placeholder="Faculty Email"
              value={facultyEmail}
              onChange={(e) => setFacultyEmail(e.target.value)}
              className="px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-black outline-none"
            />

            <input
              placeholder="Temporary Password"
              type="password"
              value={facultyPassword}
              onChange={(e) => setFacultyPassword(e.target.value)}
              className="px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-black outline-none"
            />
          </div>

          <button
            disabled={creating}
            className="w-fit px-6 py-3 rounded-xl bg-black text-white font-semibold hover:bg-zinc-900 transition disabled:opacity-60"
          >
            {creating ? "Creating..." : "Create Faculty"}
          </button>

          {/* Messages */}
          {successMsg && (
            <p className="text-green-600 font-semibold">{successMsg}</p>
          )}

          {errorMsg && (
            <p className="text-red-600 font-semibold">{errorMsg}</p>
          )}
        </form>
      </div>

      {/* ✅ Quick Admin Features Section */}
      <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Materials Card */}
        <div className="bg-white rounded-3xl shadow-sm p-6 border border-gray-200 hover:shadow-lg transition">
          <h2 className="text-xl font-bold text-gray-900">Course Materials</h2>
          <p className="mt-2 text-gray-600 text-sm">
            Upload PDFs, videos, and helpful links for students.
          </p>

          <button
            onClick={() => navigate("/admin/materials")}
            className="mt-5 w-full px-4 py-3 rounded-xl bg-black text-white font-semibold hover:bg-zinc-900 transition"
          >
            Manage Materials →
          </button>
        </div>

        {/* Assignments Card */}
        <div className="bg-white rounded-3xl shadow-sm p-6 border border-gray-200 hover:shadow-lg transition">
          <h2 className="text-xl font-bold text-gray-900">Assignments</h2>
          <p className="mt-2 text-gray-600 text-sm">
            Create assignments, set due dates, and publish instantly.
          </p>

          <button
            onClick={() => navigate("/admin/assignments")}
            className="mt-5 w-full px-4 py-3 rounded-xl bg-black text-white font-semibold hover:bg-zinc-900 transition"
          >
            Manage Assignments →
          </button>
        </div>

        {/* Submissions Card */}
        <div className="bg-white rounded-3xl shadow-sm p-6 border border-gray-200 hover:shadow-lg transition">
          <h2 className="text-xl font-bold text-gray-900">
            Student Submissions
          </h2>
          <p className="mt-2 text-gray-600 text-sm">
            Review submissions and track student progress easily.
          </p>

          <button
            onClick={() => navigate("/admin/submissions")}
            className="mt-5 w-full px-4 py-3 rounded-xl bg-black text-white font-semibold hover:bg-zinc-900 transition"
          >
            View Submissions →
          </button>
        </div>
      </div>
    </div>
  );
}
