import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const API_URL = "http://localhost:5000/api/users";

const Home = () => {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    attendancePercentage: 0,
    todayAttendance: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch(`${API_URL}/public/stats`);
        if (response.ok) {
          const data = await response.json();
          setStats(data);
        }
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_15%_20%,rgba(100,116,255,0.25),transparent_38%),radial-gradient(circle_at_85%_5%,rgba(56,189,248,0.22),transparent_32%),linear-gradient(160deg,#f5f7ff_0%,#eef3ff_45%,#f8fbff_100%)] px-4 py-5 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-[1250px] overflow-hidden rounded-[34px] border border-white/60 bg-white/70 shadow-[0_35px_80px_-42px_rgba(25,42,105,0.45)] backdrop-blur-md">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e3e9ff] px-5 py-4 sm:px-8 sm:py-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#6b7cb5]">
              SPPU
            </p>
            <h1 className="text-xl font-bold text-[#101a42] sm:text-2xl">
              Attendance Management Platform
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="rounded-xl border border-[#d7defb] bg-white px-4 py-2 text-sm font-medium text-[#2f3d78] transition hover:border-[#bcc8f8] hover:bg-[#f9fbff]"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="rounded-xl border border-[#d7defb] bg-white px-4 py-2 text-sm font-medium text-[#2f3d78] transition hover:border-[#bcc8f8] hover:bg-[#f9fbff]"
            >
              Teachers Register
            </Link>
            <Link
              to="/login"
              className="rounded-xl bg-[#4d64f4] px-4 py-2 text-sm font-semibold text-white shadow-[0_14px_28px_-16px_rgba(56,74,209,0.9)] transition hover:bg-[#445ae6]"
            >
              Open Dashboard
            </Link>
          </div>
        </header>

        <main className="px-5 py-6 sm:px-8 sm:py-8">
          <section className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
            <article className="rounded-3xl bg-gradient-to-br from-[#22306d] via-[#3449a7] to-[#556df4] p-6 text-white sm:p-8">
              <p className="text-xs uppercase tracking-[0.18em] text-[#c9d2ff]">
                Smart School Operations
              </p>
              <h2 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">
                Manage Attendance, Teachers and Students From One Place
              </h2>
              <p className="mt-4 max-w-xl text-sm text-[#dde4ff] sm:text-base">
                Professional and scalable system for daily attendance workflows,
                reporting, and class-level management with a clean admin-first
                experience.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/login"
                  className="rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-[#22306d] transition hover:bg-[#eef2ff]"
                >
                  Go To Admin Panel
                </Link>
                <Link
                  to="/attendance-report"
                  className="rounded-xl border border-white/35 bg-white/10 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-white/20"
                >
                  View Reports
                </Link>
              </div>
            </article>

            <article className="rounded-3xl border border-[#dde5ff] bg-white p-5 sm:p-6">
              <p className="text-sm font-semibold text-[#1d2752]">Quick Insights</p>
              <div className="mt-4 space-y-3">
                {/* Attendance Snapshot */}
                <div className="rounded-2xl border border-[#e7ecff] bg-[#f9fbff] p-3">
                  <p className="text-sm font-medium text-[#273362]">Attendance Snapshot</p>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#e9eeff]">
                      <div 
                        className="h-full rounded-full bg-green-500" 
                        style={{ width: `${stats.attendancePercentage}%` }}
                      />
                    </div>
                    <span className="ml-2 text-xs font-bold text-green-600">
                      {loading ? "..." : `${stats.attendancePercentage}%`}
                    </span>
                  </div>
                </div>

                {/* Class Health */}
                <div className="rounded-2xl border border-[#e7ecff] bg-[#f9fbff] p-3">
                  <p className="text-sm font-medium text-[#273362]">Class Health</p>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#e9eeff]">
                      <div 
                        className="h-full rounded-full bg-blue-500" 
                        style={{ width: `${stats.totalStudents > 0 ? Math.min(100, (stats.todayAttendance / stats.totalStudents) * 100) : 0}%` }}
                      />
                    </div>
                    <span className="ml-2 text-xs font-bold text-blue-600">
                      {loading ? "..." : stats.todayAttendance}
                    </span>
                  </div>
                </div>

                {/* Faculty Status */}
                <div className="rounded-2xl border border-[#e7ecff] bg-[#f9fbff] p-3">
                  <p className="text-sm font-medium text-[#273362]">Faculty Status</p>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[#e9eeff]">
                      <div 
                        className="h-full rounded-full bg-emerald-500" 
                        style={{ width: `${stats.totalTeachers > 0 ? 100 : 0}%` }}
                      />
                    </div>
                    <span className="ml-2 text-xs font-bold text-emerald-600">
                      {loading ? "..." : `${stats.totalTeachers} Active`}
                    </span>
                  </div>
                </div>
              </div>
            </article>
          </section>

          <section className="mt-5 grid gap-4 md:grid-cols-3">
            {[
              {
                title: "Teacher Management",
                text: "Centralized faculty directory with class mapping and quick access controls.",
                link: "/teachers",
              },
              {
                title: "Student Tracking",
                text: "Maintain student attendance lifecycle with clear status-based workflows.",
                link: "/students",
              },
              {
                title: "Reports & Analytics",
                text: "Track trends and generate attendance performance summaries efficiently.",
                link: "/attendance-report",
              },
            ].map((feature) => (
              <Link
                to={feature.link}
                key={feature.title}
                className="rounded-2xl border border-[#dde5ff] bg-white p-5 shadow-[0_18px_34px_-30px_rgba(15,34,90,0.6)] transition hover:border-[#b8c3ff] hover:shadow-[0_25px_40px_-35px_rgba(15,34,90,0.7)]"
              >
                <h3 className="text-lg font-bold text-[#1a2452]">{feature.title}</h3>
                <p className="mt-2 text-sm text-[#52608f]">{feature.text}</p>
              </Link>
            ))}
          </section>

          {/* <section className="mt-5 rounded-3xl border border-[#dde5ff] bg-white px-5 py-5 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-[#7183be]">
                  Workflow
                </p>
                <h3 className="mt-1 text-xl font-bold text-[#18244f]">
                  Built For Daily Operations
                </h3>
              </div>
              <Link
                to="/mark-attendance"
                className="rounded-xl border border-[#d5ddfb] bg-[#f7f9ff] px-4 py-2 text-sm font-medium text-[#2f3d78] transition hover:border-[#bbc7f9] hover:bg-[#eef3ff]"
              >
                Start Attendance
              </Link>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                { name: "Create Classes", link: "/admin" },
                { name: "Assign Teachers", link: "/teachers" },
                { name: "Track Daily Attendance", link: "/mark-attendance" }
              ].map((step) => (
                <Link
                  to={step.link}
                  key={step.name}
                  className="rounded-2xl border border-[#e3e9ff] bg-[#fbfcff] p-4 transition hover:border-[#b8c3ff] hover:bg-[#f1f4ff]"
                >
                  <p className="text-sm font-semibold text-[#273362]">{step.name}</p>
                  <div className="mt-3 h-2 rounded-full bg-[#e9eeff]" />
                </Link>
              ))}
            </div>
          </section> */}
        </main>
      </div>
    </div>
  );
};

export default Home;

