import { useState } from "react";
import { useNavigate, NavLink } from "react-router-dom";
import { apiFetch } from "../api/api";
import { login } from "../auth/auth";

export default function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setErr("");
    setMsg("");
    setLoading(true);

    const payload = {
      name: name.trim(),
      email: email.trim(),
      password,
    };

    try {
      // ✅ 1) Register student
      await apiFetch("/auth/register", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      // ✅ 2) Auto-login using the same credentials
      await login(payload.email, payload.password);

      // ✅ 3) Go to Courses
      navigate("/courses");
    } catch (error) {
      setErr(error?.message || "Registration failed ❌");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[70vh] flex items-center justify-center">
      <div className="w-full max-w-md bg-black text-white rounded-3xl shadow-xl p-8 border border-white/10">
        <h1 className="text-3xl font-extrabold tracking-tight">
          Create your account
        </h1>
        <p className="mt-2 text-white/70">
          Register as a student and start learning on OpenUni Connect.
        </p>

        {err && (
          <div className="mt-5 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-red-200">
            {err}
          </div>
        )}

        {msg && (
          <div className="mt-5 rounded-2xl border border-green-500/30 bg-green-500/10 px-4 py-3 text-green-200">
            {msg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 grid gap-4">
          <div>
            <label className="text-sm text-white/70">Full Name</label>
            <input
              className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 outline-none focus:border-white/30"
              placeholder="Vinay Goud"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoComplete="name"
            />
          </div>

          <div>
            <label className="text-sm text-white/70">Email</label>
            <input
              className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 outline-none focus:border-white/30"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div>
            <label className="text-sm text-white/70">Password</label>
            <input
              type="password"
              className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 outline-none focus:border-white/30"
              placeholder="Create a password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="new-password"
              minLength={6}
            />
            <div className="mt-2 text-xs text-white/50">
              Tip: Use at least 6 characters.
            </div>
          </div>

          <button
            disabled={loading}
            className="mt-2 w-full rounded-xl bg-white text-black px-5 py-3 font-semibold disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>

          <div className="text-sm text-white/70 text-center">
            Already have an account?{" "}
            <NavLink to="/login" className="text-white font-semibold underline">
              Login
            </NavLink>
          </div>
        </form>
      </div>
    </div>
  );
}
