import { useEffect, useState } from "react";

import { getAllCourses } from "../api/courses";
import {
  getMaterialsByCourse,
  createMaterial,
  deleteMaterial,
} from "../api/materials";

export default function AdminMaterials() {
  const [courses, setCourses] = useState([]);
  const [courseId, setCourseId] = useState("");
  const [materials, setMaterials] = useState([]);

  const [form, setForm] = useState({ title: "", url: "", type: "PDF" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load courses on page load
  useEffect(() => {
    (async () => {
      try {
        setError("");
        const data = await getAllCourses();
        setCourses(Array.isArray(data) ? data : []);
        if (data?.length) setCourseId(String(data[0].id));
      } catch (e) {
        setError(e.message);
      }
    })();
  }, []);

  // Load materials when course changes
  useEffect(() => {
    if (!courseId) return;
    (async () => {
      try {
        setError("");
        const data = await getMaterialsByCourse(courseId);
        setMaterials(Array.isArray(data) ? data : []);
      } catch (e) {
        setError(e.message);
      }
    })();
  }, [courseId]);

  function onChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function onAdd(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!courseId) return setError("Select a course.");
    if (!form.title.trim()) return setError("Title is required.");
    if (!form.url.trim()) return setError("URL is required.");
    if (!form.type.trim()) return setError("Type is required.");

    try {
      await createMaterial(courseId, {
        title: form.title.trim(),
        url: form.url.trim(),
        type: form.type.trim().toUpperCase(),
      });

      setSuccess("Material added ✅");
      setForm({ title: "", url: "", type: "PDF" });

      const refreshed = await getMaterialsByCourse(courseId);
      setMaterials(Array.isArray(refreshed) ? refreshed : []);
    } catch (e2) {
      setError(e2.message);
    }
  }

  async function onDelete(id) {
    setError("");
    setSuccess("");
    try {
      await deleteMaterial(id);
      setMaterials((m) => m.filter((x) => x.id !== id));
      setSuccess("Material deleted ✅");
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: 24 }}>
      <h2 style={{ marginTop: 0 }}>Admin: Course Materials</h2>
      <p style={{ opacity: 0.75, marginTop: 6 }}>
        Select a course and add materials (PDF / VIDEO / LINK).
      </p>

      {error && (
        <div style={{ padding: 12, borderRadius: 10, background: "#ffe6e6", marginBottom: 12 }}>
          <b>Error:</b> {error}
        </div>
      )}
      {success && (
        <div style={{ padding: 12, borderRadius: 10, background: "#e8ffe6", marginBottom: 12 }}>
          {success}
        </div>
      )}

      <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16 }}>
        <b style={{ minWidth: 90 }}>Course</b>
        <select
          value={courseId}
          onChange={(e) => setCourseId(e.target.value)}
          style={{ padding: 10, borderRadius: 10, minWidth: 360 }}
        >
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.code} - {c.title}
            </option>
          ))}
        </select>
      </div>

      <div style={{ border: "1px solid #ddd", borderRadius: 14, padding: 16, marginBottom: 20 }}>
        <h3 style={{ marginTop: 0 }}>Add Material</h3>

        <form onSubmit={onAdd} style={{ display: "grid", gap: 12 }}>
          <input
            name="title"
            value={form.title}
            onChange={onChange}
            placeholder="Title (ex: Week 1 Slides)"
            style={{ padding: 10, borderRadius: 10, border: "1px solid #ccc" }}
          />

          <input
            name="url"
            value={form.url}
            onChange={onChange}
            placeholder="URL (https://...)"
            style={{ padding: 10, borderRadius: 10, border: "1px solid #ccc" }}
          />

          <select
            name="type"
            value={form.type}
            onChange={onChange}
            style={{ padding: 10, borderRadius: 10, border: "1px solid #ccc", maxWidth: 240 }}
          >
            <option value="PDF">PDF</option>
            <option value="VIDEO">VIDEO</option>
            <option value="LINK">LINK</option>
          </select>

          <button
            type="submit"
            style={{
              padding: "10px 14px",
              borderRadius: 12,
              border: "1px solid #111",
              background: "#111",
              color: "white",
              cursor: "pointer",
              justifySelf: "end",
            }}
          >
            Add Material
          </button>
        </form>
      </div>

      <div style={{ border: "1px solid #ddd", borderRadius: 14, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>Materials</h3>

        {materials.length === 0 ? (
          <p style={{ opacity: 0.7 }}>No materials yet for this course.</p>
        ) : (
          <div style={{ display: "grid", gap: 10 }}>
            {materials.map((m) => (
              <div
                key={m.id}
                style={{
                  border: "1px solid #eee",
                  padding: 12,
                  borderRadius: 12,
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 12,
                }}
              >
                <div>
                  <div style={{ display: "flex", gap: 10 }}>
                    <b>{m.title}</b>
                    <span style={{ opacity: 0.7 }}>({m.type})</span>
                  </div>
                  <a href={m.url} target="_blank" rel="noreferrer">
                    Open
                  </a>
                </div>

                <button
                  onClick={() => onDelete(m.id)}
                  style={{
                    padding: "8px 10px",
                    borderRadius: 12,
                    border: "1px solid #c33",
                    background: "white",
                    color: "#c33",
                    cursor: "pointer",
                    height: 40,
                    alignSelf: "center",
                  }}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
