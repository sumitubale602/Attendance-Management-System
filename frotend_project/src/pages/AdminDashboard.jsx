import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

// Get unique classes from students
const getUniqueClasses = (students) => {
  const classes = [...new Set(students.map(s => s.className).filter(Boolean))];
  return classes.length;
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    totalClasses: 0,
    totalAttendance: 0,
    todayAttendance: { present: 0, absent: 0, total: 0 }
  });
  const [recentAttendance, setRecentAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [adminName, setAdminName] = useState("");

  // API URLs
  const API_URL = "http://localhost:5000/api";
  const ATTENDANCE_URL = "http://localhost:5000/api/attendance";

  // Get auth token
  const getToken = () => localStorage.getItem("token");
  const getRole = () => localStorage.getItem("role");

  // Fetch dashboard data
  const fetchDashboardData = async () => {
    const token = getToken();
    const role = getRole();
    
    if (!token) {
      setError("Please login to access admin dashboard");
      setLoading(false);
      return;
    }

    if (role !== "admin") {
      setError("Access denied. Admin privileges required.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      
      // Create headers with auth token
      const headers = {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      };
      
      // Fetch all data in parallel
      const [studentsRes, teachersRes, attendanceRes] = await Promise.all([
        fetch(`${API_URL}/users/students`, { headers }),
        fetch(`${API_URL}/users/teachers`, { headers }),
        fetch(`${ATTENDANCE_URL}/all`, { headers })
      ]);

      // Handle responses
      let students = [];
      let teachers = [];
      let attendance = [];

      if (studentsRes.ok) {
        students = await studentsRes.json();
      }
      
      if (teachersRes.ok) {
        teachers = await teachersRes.json();
      }
      
      if (attendanceRes.ok) {
        attendance = await attendanceRes.json();
      }

      // Calculate today's attendance
      const today = new Date().toISOString().split('T')[0];
      const todayAttendance = attendance.filter(a => {
        const recordDate = new Date(a.createdAt).toISOString().split('T')[0];
        return recordDate === today;
      });

      const presentToday = todayAttendance.filter(a => a.status === "Present").length;
      const absentToday = todayAttendance.filter(a => a.status === "Absent").length;

      // Get unique classes
      const uniqueClasses = getUniqueClasses(students);

      setStats({
        totalStudents: students.length,
        totalTeachers: teachers.length,
        totalClasses: uniqueClasses,
        totalAttendance: attendance.length,
        todayAttendance: {
          present: presentToday,
          absent: absentToday,
          total: todayAttendance.length
        }
      });

      // Get recent attendance (last 10 records)
      const recent = attendance.slice(0, 10);
      setRecentAttendance(recent);

      // Get admin name from localStorage
      const adminData = localStorage.getItem("adminData");
      if (adminData) {
        const parsed = JSON.parse(adminData);
        setAdminName(parsed.name || "Admin");
      } else {
        setAdminName("Admin");
      }

    } catch (err) {
      console.error("Error fetching dashboard data:", err);
      setError("Failed to load dashboard data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Check if user is admin and fetch data
  useEffect(() => {
    const token = getToken();
    const role = getRole();
    
    if (!token) {
      navigate("/login");
      return;
    }
    
    if (role !== "admin") {
      navigate("/");
      return;
    }
    
    // Token exists and role is admin, fetch dashboard data
    fetchDashboardData();
  }, [navigate]);

  // Calculate attendance percentage
  const getAttendancePercentage = () => {
    const { present, total } = stats.todayAttendance;
    if (total === 0) return 0;
    return Math.round((present / total) * 100);
  };

  // Get greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  // Format time
  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[radial-gradient(circle_at_15%_20%,rgba(100,116,255,0.25),transparent_38%),radial-gradient(circle_at_85%_5%,rgba(56,189,248,0.22),transparent_32%),linear-gradient(160deg,#f5f7ff_0%,#eef3ff_45%,#f8fbff_100%)] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#dce3ff] border-t-[#4d64f4]"></div>
          <p className="text-[#5a668f]">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_15%_20%,rgba(100,116,255,0.25),transparent_38%),radial-gradient(circle_at_85%_5%,rgba(56,189,248,0.22),transparent_32%),linear-gradient(160deg,#f5f7ff_0%,#eef3ff_45%,#f8fbff_100%)] px-4 py-5 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-[1400px]">
        {/* Header */}
        <header className="mb-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#6b7cb5]">
                Admin Dashboard
              </p>
              <h1 className="text-2xl font-bold text-[#101a42] sm:text-3xl">
                {getGreeting()}, {adminName}! 👋
              </h1>
              <p className="mt-1 text-[#5a668f]">
                Here's what's happening with your attendance system today.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm text-[#5a668f] shadow-sm sm:flex">
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </div>
            </div>
          </div>
        </header>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-700">
            {error}
          </div>
        )}

        {/* Statistics Cards */}
        <section className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Total Students */}
          <div className="group relative overflow-hidden rounded-3xl border border-white/60 bg-white/70 p-6 shadow-[0_8px_30px_-8px_rgba(31,38,135,0.15)] backdrop-blur-md transition-all hover:shadow-[0_8px_30px_-8px_rgba(31,38,135,0.25)]">
            <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-[#4d64f4]/10 transition-transform group-hover:scale-150"></div>
            <div className="relative">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#4d64f4] to-[#6366f1] shadow-lg">
                <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <p className="text-sm font-medium text-[#5a668f]">Total Students</p>
              <p className="mt-1 text-3xl font-bold text-[#101a42]">{stats.totalStudents}</p>
              <Link to="/students" className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-[#4d64f4] transition hover:gap-2">
                View All Students
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          </div>

          {/* Total Teachers */}
          <div className="group relative overflow-hidden rounded-3xl border border-white/60 bg-white/70 p-6 shadow-[0_8px_30px_-8px_rgba(31,38,135,0.15)] backdrop-blur-md transition-all hover:shadow-[0_8px_30px_-8px_rgba(31,38,135,0.25)]">
            <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-emerald-500/10 transition-transform group-hover:scale-150"></div>
            <div className="relative">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-lg">
                <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <p className="text-sm font-medium text-[#5a668f]">Total Teachers</p>
              <p className="mt-1 text-3xl font-bold text-[#101a42]">{stats.totalTeachers}</p>
              <Link to="/teachers" className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-emerald-600 transition hover:gap-2">
                Manage Teachers
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          </div>

          {/* Total Classes */}
          <div className="group relative overflow-hidden rounded-3xl border border-white/60 bg-white/70 p-6 shadow-[0_8px_30px_-8px_rgba(31,38,135,0.15)] backdrop-blur-md transition-all hover:shadow-[0_8px_30px_-8px_rgba(31,38,135,0.25)]">
            <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-amber-500/10 transition-transform group-hover:scale-150"></div>
            <div className="relative">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-amber-600 shadow-lg">
                <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <p className="text-sm font-medium text-[#5a668f]">Total Classes</p>
              <p className="mt-1 text-3xl font-bold text-[#101a42]">{stats.totalClasses}</p>
              <p className="mt-3 text-sm text-[#5a668f]">Active classes</p>
            </div>
          </div>

          {/* Today's Attendance */}
          <div className="group relative overflow-hidden rounded-3xl border border-white/60 bg-white/70 p-6 shadow-[0_8px_30px_-8px_rgba(31,38,135,0.15)] backdrop-blur-md transition-all hover:shadow-[0_8px_30px_-8px_rgba(31,38,135,0.25)]">
            <div className="absolute -right-4 -top-4 h-24 w-24 rounded-full bg-cyan-500/10 transition-transform group-hover:scale-150"></div>
            <div className="relative">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-cyan-600 shadow-lg">
                <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <p className="text-sm font-medium text-[#5a668f]">Today's Attendance</p>
              <p className="mt-1 text-3xl font-bold text-[#101a42]">{getAttendancePercentage()}%</p>
              <div className="mt-2 flex items-center gap-3 text-sm">
                <span className="flex items-center gap-1 text-green-600">
                  <span className="h-2 w-2 rounded-full bg-green-500"></span>
                  {stats.todayAttendance.present} Present
                </span>
                <span className="flex items-center gap-1 text-red-600">
                  <span className="h-2 w-2 rounded-full bg-red-500"></span>
                  {stats.todayAttendance.absent} Absent
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Quick Actions */}
        <section className="mb-8">
          <h2 className="mb-4 text-xl font-bold text-[#101a42]">Quick Actions</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              to="/add-student"
              className="group flex items-center gap-4 rounded-2xl border border-[#dde5ff] bg-white p-4 transition hover:border-[#4d64f4] hover:shadow-lg"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#4d64f4]/10 text-[#4d64f4] transition group-hover:bg-[#4d64f4] group-hover:text-white">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
              </div>
              <div>
                <p className="font-semibold text-[#101a42]">Add Student</p>
                <p className="text-sm text-[#5a668f]">Register new student</p>
              </div>
            </Link>

            <Link
              to="/teachers"
              className="group flex items-center gap-4 rounded-2xl border border-[#dde5ff] bg-white p-4 transition hover:border-emerald-500 hover:shadow-lg"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 transition group-hover:bg-emerald-500 group-hover:text-white">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
              </div>
              <div>
                <p className="font-semibold text-[#101a42]">Add Teacher</p>
                <p className="text-sm text-[#5a668f]">Register new teacher</p>
              </div>
            </Link>

            <Link
              to="/mark-attendance"
              className="group flex items-center gap-4 rounded-2xl border border-[#dde5ff] bg-white p-4 transition hover:border-amber-500 hover:shadow-lg"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 transition group-hover:bg-amber-500 group-hover:text-white">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
              </div>
              <div>
                <p className="font-semibold text-[#101a42]">Mark Attendance</p>
                <p className="text-sm text-[#5a668f]">Record daily attendance</p>
              </div>
            </Link>

            <Link
              to="/attendance-report"
              className="group flex items-center gap-4 rounded-2xl border border-[#dde5ff] bg-white p-4 transition hover:border-cyan-500 hover:shadow-lg"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-600 transition group-hover:bg-cyan-500 group-hover:text-white">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <p className="font-semibold text-[#101a42]">View Reports</p>
                <p className="text-sm text-[#5a668f]">Attendance analytics</p>
              </div>
            </Link>
          </div>
        </section>

        {/* Main Content Grid */}
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Recent Attendance */}
          <section className="lg:col-span-2">
            <div className="overflow-hidden rounded-3xl border border-white/60 bg-white/70 shadow-[0_8px_30px_-8px_rgba(31,38,135,0.15)] backdrop-blur-md">
              <div className="border-b border-[#e3e9ff] px-6 py-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-[#101a42]">Recent Attendance</h2>
                  <Link to="/attendance-report" className="text-sm font-medium text-[#4d64f4] transition hover:underline">
                    View All
                  </Link>
                </div>
              </div>
              
              {recentAttendance.length === 0 ? (
                <div className="px-6 py-12 text-center">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#f4f7ff]">
                    <svg className="h-8 w-8 text-[#9aa3d2]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  </div>
                  <p className="text-[#5a668f]">No attendance records yet</p>
                  <Link to="/mark-attendance" className="mt-3 inline-block text-sm font-medium text-[#4d64f4]">
                    Mark first attendance
                  </Link>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-[#e8ecff] bg-[#f9fbff]">
                        <th className="px-6 py-3 text-left text-sm font-semibold text-[#101a42]">User</th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-[#101a42]">Role</th>
                        <th className="px-6 py-3 text-center text-sm font-semibold text-[#101a42]">Status</th>
                        <th className="px-6 py-3 text-right text-sm font-semibold text-[#101a42]">Date & Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentAttendance.map((record, index) => (
                        <tr key={record._id} className={`border-b border-[#e8ecff] ${index % 2 === 0 ? 'bg-white' : 'bg-[#f9fbff]/50'}`}>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#4d64f4]/10 text-[#4d64f4] font-semibold">
                                {record.user?.name?.charAt(0).toUpperCase() || 'U'}
                              </div>
                              <span className="font-medium text-[#101a42]">{record.user?.name || 'Unknown'}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium capitalize ${
                              record.user?.role === 'teacher' ? 'bg-emerald-100 text-emerald-700' :
                              record.user?.role === 'student' ? 'bg-blue-100 text-blue-700' :
                              'bg-gray-100 text-gray-700'
                            }`}>
                              {record.user?.role || 'user'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${
                              record.status === 'Present' 
                                ? 'bg-green-100 text-green-700' 
                                : 'bg-red-100 text-red-700'
                            }`}>
                              {record.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="text-sm text-[#5a668f]">
                              <p>{formatDate(record.createdAt)}</p>
                              <p className="text-xs">{formatTime(record.createdAt)}</p>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>

          {/* Sidebar - System Status & Info */}
          <section className="space-y-6">
            {/* Attendance Overview */}
            <div className="overflow-hidden rounded-3xl border border-white/60 bg-white/70 shadow-[0_8px_30px_-8px_rgba(31,38,135,0.15)] backdrop-blur-md">
              <div className="border-b border-[#e3e9ff] px-6 py-4">
                <h2 className="text-xl font-bold text-[#101a42]">Attendance Overview</h2>
              </div>
              <div className="p-6">
                <div className="mb-6">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-medium text-[#101a42]">Today's Progress</span>
                    <span className="text-sm font-bold text-[#101a42]">{getAttendancePercentage()}%</span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-[#e8ecff]">
                    <div 
                      className={`h-full rounded-full transition-all ${
                        getAttendancePercentage() >= 75 ? 'bg-green-500' :
                        getAttendancePercentage() >= 50 ? 'bg-amber-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${getAttendancePercentage()}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between rounded-xl bg-[#f4f7ff] p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
                        <svg className="h-5 w-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <span className="text-sm font-medium text-[#101a42]">Present</span>
                    </div>
                    <span className="font-bold text-green-600">{stats.todayAttendance.present}</span>
                  </div>

                  <div className="flex items-center justify-between rounded-xl bg-[#f4f7ff] p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100">
                        <svg className="h-5 w-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </div>
                      <span className="text-sm font-medium text-[#101a42]">Absent</span>
                    </div>
                    <span className="font-bold text-red-600">{stats.todayAttendance.absent}</span>
                  </div>

                  <div className="flex items-center justify-between rounded-xl bg-[#f4f7ff] p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#4d64f4]/10">
                        <svg className="h-5 w-5 text-[#4d64f4]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                      </div>
                      <span className="text-sm font-medium text-[#101a42]">Total Records</span>
                    </div>
                    <span className="font-bold text-[#4d64f4]">{stats.totalAttendance}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div className="overflow-hidden rounded-3xl border border-white/60 bg-white/70 shadow-[0_8px_30px_-8px_rgba(31,38,135,0.15)] backdrop-blur-md">
              <div className="border-b border-[#e3e9ff] px-6 py-4">
                <h2 className="text-xl font-bold text-[#101a42]">Quick Links</h2>
              </div>
              <div className="p-4">
                <div className="space-y-2">
                  <Link 
                    to="/students" 
                    className="flex items-center gap-3 rounded-xl p-3 text-[#101a42] transition hover:bg-[#f4f7ff]"
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#4d64f4]/10 text-[#4d64f4]">
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </div>
                    <span className="font-medium">Manage Students</span>
                    <svg className="ml-auto h-4 w-4 text-[#9aa3d2]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>

                  <Link 
                    to="/teachers" 
                    className="flex items-center gap-3 rounded-xl p-3 text-[#101a42] transition hover:bg-[#f4f7ff]"
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600">
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                    </div>
                    <span className="font-medium">Manage Teachers</span>
                    <svg className="ml-auto h-4 w-4 text-[#9aa3d2]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>

                  <Link 
                    to="/mark-attendance" 
                    className="flex items-center gap-3 rounded-xl p-3 text-[#101a42] transition hover:bg-[#f4f7ff]"
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600">
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                      </svg>
                    </div>
                    <span className="font-medium">Mark Attendance</span>
                    <svg className="ml-auto h-4 w-4 text-[#9aa3d2]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>

                  <Link 
                    to="/attendance-report" 
                    className="flex items-center gap-3 rounded-xl p-3 text-[#101a42] transition hover:bg-[#f4f7ff]"
                  >
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-600">
                      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <span className="font-medium">View Reports</span>
                    <svg className="ml-auto h-4 w-4 text-[#9aa3d2]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                </div>
              </div>
            </div>

            {/* System Info */}
            <div className="overflow-hidden rounded-3xl border border-white/60 bg-gradient-to-br from-[#22306d] via-[#3449a7] to-[#556df4] shadow-[0_8px_30px_-8px_rgba(31,38,135,0.15)]">
              <div className="p-6 text-white">
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/20">
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <span className="font-semibold">System Info</span>
                </div>
                <div className="space-y-2 text-sm text-[#c9d2ff]">
                  <p>Attendance Management System v1.0</p>
                  <p>Backend: Running</p>
                  <p>Database: Connected</p>
                </div>
                <div className="mt-4 flex items-center gap-2">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-green-400"></span>
                  <span className="text-sm font-medium">All systems operational</span>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

