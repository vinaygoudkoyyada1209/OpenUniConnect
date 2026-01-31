import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { login, logout } from "../auth/auth";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setErr("");
    setLoading(true);

    try {
      // ✅ login() now verifies with backend (/auth/me) and stores role correctly
      await login(username, password);

      // ✅ Redirect after successful login
      navigate("/courses");
    } catch (error) {
      // ❌ Bad creds or backend blocked
      logout();
      setErr(error?.message || "Invalid username or password ❌");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: 420, margin: "60px auto" }}>
      <h2>Login Page</h2>

      {err && <p style={{ color: "red" }}>{err}</p>}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 12 }}>
          <label>Username</label>
          <input
            style={{ width: "100%", padding: 10 }}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            autoComplete="username"
          />
        </div>

        <div style={{ marginBottom: 12 }}>
          <label>Password</label>
          <input
            style={{ width: "100%", padding: 10 }}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
        </div>

        <button disabled={loading} style={{ width: "100%", padding: 10 }}>
          {loading ? "Checking..." : "Login"}
        </button>
      </form>
    </div>
  );
}
