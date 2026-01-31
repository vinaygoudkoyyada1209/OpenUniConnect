import { useNavigate } from "react-router-dom";
import { isLoggedIn, isAdmin } from "../auth/auth";

export default function Home() {
  const navigate = useNavigate();
  const loggedIn = isLoggedIn();
  const admin = isAdmin();

  return (
    <div className="w-full">
      {/* Hero */}
      <div className="rounded-3xl bg-black text-white shadow-2xl overflow-hidden">
        <div className="p-10 md:p-14">
          {/* Top badge row */}
          <div className="flex items-center justify-between gap-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold">
              <span className="text-green-400">●</span>
              Your learning hub
            </div>

            <div className="hidden md:flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2">
              <div className="h-9 w-9 rounded-lg bg-green-500/20 flex items-center justify-center border border-green-500/30">
                <span className="text-green-300 text-lg">✓</span>
              </div>
              <div className="text-sm">
                <div className="font-semibold leading-4">OpenUni Verified</div>
                <div className="text-white/70 leading-4">Secure access</div>
              </div>
            </div>
          </div>

          {/* Headline */}
          <h1 className="mt-8 text-4xl md:text-6xl font-extrabold tracking-tight">
            Welcome to <span className="text-white">OpenUni Connect</span>
          </h1>

          {/* Subtext */}
          <p className="mt-5 text-white/80 text-lg md:text-xl max-w-3xl">
            Browse courses, enroll, access materials, and submit assignments — all in one
            platform built for a smooth university experience.
          </p>

          {/* CTA buttons */}
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <button
              onClick={() => navigate("/courses")}
              className="px-8 py-3 rounded-xl bg-white text-black font-semibold hover:bg-gray-200 transition"
            >
              Browse Courses
            </button>

            {!loggedIn ? (
              <button
                onClick={() => navigate("/login")}
                className="px-8 py-3 rounded-xl border border-white/25 text-white font-semibold hover:bg-white/10 transition"
              >
                Login
              </button>
            ) : (
              <button
                onClick={() => navigate("/my-enrollments")}
                className="px-8 py-3 rounded-xl border border-white/25 text-white font-semibold hover:bg-white/10 transition"
              >
                Go to My Enrollments
              </button>
            )}

            {loggedIn && admin && (
              <button
                onClick={() => navigate("/admin/materials")}
                className="px-8 py-3 rounded-xl bg-red-600 text-white font-semibold hover:bg-red-700 transition"
              >
                Admin Materials
              </button>
            )}
          </div>

          {/* Quick stats */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
              <div className="text-sm text-white/70">Everything in one place</div>
              <div className="mt-2 text-xl font-bold">Courses + Materials</div>
              <div className="mt-1 text-sm text-white/70">
                No scattered links — fully organized.
              </div>
            </div>

            <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
              <div className="text-sm text-white/70">Smooth workflow</div>
              <div className="mt-2 text-xl font-bold">Enroll + Track</div>
              <div className="mt-1 text-sm text-white/70">
                Enrollment status and progress in one view.
              </div>
            </div>

            <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
              <div className="text-sm text-white/70">Assignment ready</div>
              <div className="mt-2 text-xl font-bold">Submit Online</div>
              <div className="mt-1 text-sm text-white/70">
                Built to support submissions and review.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Secondary section */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white border border-gray-200 shadow-sm p-6">
          <div className="text-sm font-semibold text-gray-700">For Students</div>
          <div className="mt-2 text-xl font-bold text-gray-900">
            Learn faster with structured content
          </div>
          <p className="mt-2 text-gray-600">
            View course details, open learning materials instantly, and submit assignments
            without confusion.
          </p>
          <button
            onClick={() => navigate("/courses")}
            className="mt-4 inline-flex items-center justify-center rounded-lg bg-black px-5 py-2.5 text-sm font-semibold text-white hover:bg-zinc-900 transition"
          >
            Explore Courses →
          </button>
        </div>

        <div className="rounded-2xl bg-white border border-gray-200 shadow-sm p-6">
          <div className="text-sm font-semibold text-gray-700">For Admins</div>
          <div className="mt-2 text-xl font-bold text-gray-900">
            Manage content with a clean workflow
          </div>
          <p className="mt-2 text-gray-600">
            Add and organize materials, post assignments, and review submissions efficiently.
          </p>
          <button
            onClick={() => navigate("/admin/materials")}
            className="mt-4 inline-flex items-center justify-center rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-900 hover:bg-gray-50 transition"
          >
            Admin Panel →
          </button>
        </div>
      </div>
    </div>
  );
}
