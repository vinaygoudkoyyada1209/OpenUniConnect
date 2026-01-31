// src/pages/MyEnrollments.jsx
import { useEffect, useState } from "react";
import { getMyEnrollments } from "../api/enrollments";

export default function MyEnrollments() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getMyEnrollments()
      .then(setItems)
      .catch((e) => setError(e.message || "Failed to load enrollments"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ padding: 16 }}>Loading...</div>;

  if (error)
    return (
      <div style={{ padding: 16 }}>
        <p style={{ color: "crimson" }}>{error}</p>
      </div>
    );

  return (
    <div style={{ padding: 16 }}>
      <h2>My Enrollments</h2>

      {items.length === 0 ? (
        <p>No enrollments yet.</p>
      ) : (
        <div style={{ display: "grid", gap: 12, marginTop: 12 }}>
          {items.map((en) => (
            <div
              key={en.id}
              style={{
                border: "1px solid #ddd",
                borderRadius: 10,
                padding: 12,
              }}
            >
              <div style={{ fontWeight: 700 }}>
                {en.course?.code} — {en.course?.title}
              </div>
              <div style={{ opacity: 0.8, marginTop: 6 }}>
                Credits: {en.course?.credits}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
