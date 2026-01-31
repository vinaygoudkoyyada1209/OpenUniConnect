// src/App.jsx
import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, NavLink, Navigate } from "react-router-dom";

import Home from "./pages/Home";
import Courses from "./pages/Courses";
import Login from "./pages/Login";
import Register from "./pages/Register";
import CourseDetails from "./pages/CourseDetails";
import MyEnrollments from "./pages/MyEnrollments";

import CourseAssignments from "./pages/CourseAssignments";
import AdminAssignments from "./pages/AdminAssignments";
import AdminMaterials from "./pages/AdminMaterials";

import AdminDashboard from "./pages/Admin/AdminDashboard.jsx";
import AdminSubmissions from "./pages/Admin/AdminSubmissions.jsx";

// ✅ NEW pages for Feature 1 + Feature 3
import SubmitAssignment from "./pages/SubmitAssignment";
import AdminGradeSubmissions from "./pages/AdminGradeSubmissions";

import LogoutButton from "./components/LogoutButton";
import { isLoggedIn, isAdmin } from "./auth/auth";

/* -----------------------------
   Guards
----------------------------- */
function RequireAuth({ children }) {
  if (!isLoggedIn()) return <Navigate to="/login" replace />;
  return children;
}

function RequireAdmin({ children }) {
  if (!isLoggedIn()) return <Navigate to="/login" replace />;
  if (!isAdmin()) return <Navigate to="/" replace />;
  return children;
}

function AdminRoute({ children }) {
  return <RequireAdmin>{children}</RequireAdmin>;
}

/* -----------------------------
   Navbar styling (pill buttons)
----------------------------- */
function pillLinkClass({ isActive }) {
  return [
    "px-4 py-2 rounded-lg text-sm font-semibold transition",
    isActive
      ? "bg-white text-black"
      : "bg-zinc-800 text-white hover:bg-zinc-700",
  ].join(" ");
}

export default function App() {
  const [loggedIn, setLoggedIn] = useState(isLoggedIn());
  const [admin, setAdmin] = useState(isAdmin());

  useEffect(() => {
    const handler = () => {
      setLoggedIn(isLoggedIn());
      setAdmin(isAdmin());
    };
    window.addEventListener("auth_changed", handler);
    return () => window.removeEventListener("auth_changed", handler);
  }, []);

  const roleLabel = !loggedIn ? "" : admin ? "ADMIN" : "STUDENT";

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-100">
        {/* Top black navbar */}
        <header className="w-full bg-black shadow-md">
          <div className="w-full px-6 py-4 flex items-center justify-between">
            {/* Left: Brand */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center">
                <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
              </div>

              <div className="text-white text-xl font-bold tracking-wide">
                OpenUni Connect
              </div>
            </div>

            {/* Center: Role */}
            <div className="hidden md:flex items-center gap-2 text-sm">
              {loggedIn && (
                <>
                  <span className="text-gray-300">Role:</span>
                  <span className="text-white font-semibold">{roleLabel}</span>
                </>
              )}
            </div>

            {/* Right: Nav */}
            <nav className="flex items-center gap-3">
              <NavLink to="/" className={pillLinkClass}>
                Home
              </NavLink>

              <NavLink to="/courses" className={pillLinkClass}>
                Courses
              </NavLink>

              {loggedIn && (
                <NavLink to="/my-enrollments" className={pillLinkClass}>
                  My Enrollments
                </NavLink>
              )}

              {loggedIn && admin && (
                <NavLink to="/admin" className={pillLinkClass}>
                  Admin Dashboard
                </NavLink>
              )}

              {!loggedIn ? (
                <>
                  <NavLink
                    to="/register"
                    className="px-4 py-2 rounded-lg text-sm font-semibold bg-zinc-800 text-white hover:bg-zinc-700 transition"
                  >
                    Sign Up
                  </NavLink>

                  <NavLink
                    to="/login"
                    className="px-4 py-2 rounded-lg text-sm font-semibold bg-white text-black hover:bg-gray-200 transition"
                  >
                    Login
                  </NavLink>
                </>
              ) : (
                <LogoutButton />
              )}
            </nav>
          </div>
        </header>

        {/* Page content container */}
        <main className="w-full">
          <div className="max-w-6xl mx-auto px-6 py-10">
            <Routes>
              {/* ✅ Public */}
              <Route path="/" element={<Home />} />
              <Route path="/courses" element={<Courses />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/courses/:id" element={<CourseDetails />} />

              {/* ✅ Auth Protected */}
              <Route
                path="/my-enrollments"
                element={
                  <RequireAuth>
                    <MyEnrollments />
                  </RequireAuth>
                }
              />

              <Route
                path="/courses/:id/assignments"
                element={
                  <RequireAuth>
                    <CourseAssignments />
                  </RequireAuth>
                }
              />

              {/* ✅ NEW: Student submit assignment (Feature 1) */}
              <Route
                path="/assignments/:assignmentId/submit"
                element={
                  <RequireAuth>
                    <SubmitAssignment />
                  </RequireAuth>
                }
              />

              {/* ✅ Admin */}
              <Route
                path="/admin"
                element={
                  <AdminRoute>
                    <AdminDashboard />
                  </AdminRoute>
                }
              />

              <Route
                path="/admin/materials"
                element={
                  <AdminRoute>
                    <AdminMaterials />
                  </AdminRoute>
                }
              />

              <Route
                path="/admin/assignments"
                element={
                  <AdminRoute>
                    <AdminAssignments />
                  </AdminRoute>
                }
              />

              {/* ✅ Admin submissions dashboard (your existing page) */}
              <Route
                path="/admin/submissions"
                element={
                  <AdminRoute>
                    <AdminSubmissions />
                  </AdminRoute>
                }
              />

              {/* ✅ NEW: Grade submissions for a specific assignment (Feature 3) */}
              <Route
                path="/admin/assignments/:assignmentId/submissions"
                element={
                  <AdminRoute>
                    <AdminGradeSubmissions />
                  </AdminRoute>
                }
              />

              {/* ✅ Keep old “course-specific admin assignments” route */}
              <Route
                path="/courses/:id/assignments/admin"
                element={
                  <AdminRoute>
                    <AdminAssignments />
                  </AdminRoute>
                }
              />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </main>
      </div>
    </BrowserRouter>
  );
}
