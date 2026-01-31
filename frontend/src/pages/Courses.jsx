import { useEffect, useState } from "react";
import { getAllCourses } from "../api/courses";
import { Link } from "react-router-dom";
import { enrollMe } from "../api/enrollments";
import { isLoggedIn } from "../auth/auth";

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [enrollingId, setEnrollingId] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    getAllCourses()
      .then((data) => setCourses(data))
      .catch((err) => setError(err.message || "Failed to load courses"))
      .finally(() => setLoading(false));
  }, []);

  async function handleEnroll(courseId) {
    setMessage("");
    setError("");
    setEnrollingId(courseId);

    try {
      await enrollMe(courseId);
      setMessage("✅ Enrolled successfully!");
    } catch (e) {
      setError(e.message || "Enroll failed");
    } finally {
      setEnrollingId(null);
    }
  }

  if (loading) return <div className="p-6">Loading courses...</div>;

  if (error)
    return (
      <div className="p-6 text-red-600 font-bold">
        Error: {error}
      </div>
    );

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Courses</h1>

      {message && (
        <div className="mb-4 rounded-xl border border-green-300 bg-green-50 p-3 text-green-800">
          {message}{" "}
          <Link className="underline font-semibold" to="/my-enrollments">
            View My Enrollments →
          </Link>
        </div>
      )}

      {courses.length === 0 ? (
        <p>No courses found in backend.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {courses.map((c) => (
            <div
              key={c.id}
              className="block rounded-xl border p-4 shadow-md bg-white hover:shadow-lg transition"
            >
              <h2 className="font-semibold text-lg">{c.title}</h2>
              <p className="text-gray-600">{c.code}</p>
              <p className="mt-2 text-sm">{c.description}</p>
              <p className="mt-2 font-medium">Credits: {c.credits}</p>

              <div className="mt-4 flex items-center gap-3">
                {/* View Details */}
                <Link
                  to={`/courses/${c.id}`}
                  className="text-blue-600 text-sm underline"
                >
                  View Details →
                </Link>

                {/* Enroll */}
                {isLoggedIn() ? (
                  <button
                    onClick={() => handleEnroll(c.id)}
                    disabled={enrollingId === c.id}
                    className="ml-auto rounded-lg border px-3 py-1 text-sm font-medium hover:bg-gray-50 disabled:opacity-60"
                  >
                    {enrollingId === c.id ? "Enrolling..." : "Enroll"}
                  </button>
                ) : (
                  <Link
                    to="/login"
                    className="ml-auto text-sm text-gray-500 underline"
                  >
                    Login to enroll
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
