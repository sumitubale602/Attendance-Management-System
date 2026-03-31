import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_URL = "http://localhost:5000/api/auth";

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    role: "admin",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    
    try {
      console.log("Attempting login with:", { email: formData.email, role: formData.role });
      
      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        }),
      });

      console.log("Login response status:", response.status);
      const data = await response.json();
      console.log("Login response data:", data);

      if (response.ok) {
        // Store token, role, and user data
        localStorage.setItem("token", data.token);
        localStorage.setItem("role", data.user.role);
        if (data.user.role === "teacher") {
          localStorage.setItem("teacherData", JSON.stringify(data.user));
        } else {
          localStorage.setItem("adminData", JSON.stringify(data.user));
        }

        
        // Redirect based on role
        if (data.user.role === "admin") {
          navigate("/admin");
        } else if (data.user.role === "teacher") {
          navigate("/teacher");
        } else {
          navigate("/");
        }
      } else {
        setError(data.message || `Login failed (${response.status})`);
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("Error connecting to server. Make sure backend is running.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
      {/* Left Side - Form */}
      <div className="flex items-center justify-center p-6 lg:p-12 bg-[#f4f7ff]">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="mb-8">
            <Link to="/" className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#4d64f4] text-2xl font-bold text-white shadow-[0_14px_28px_-16px_rgba(56,74,209,0.9)]">
                S
              </span>
              <div>
                <h1 className="text-xl font-bold text-[#101a42]">SPPU</h1>
                <p className="text-xs text-[#6b7cb5]">Attendance Management</p>
              </div>
            </Link>
          </div>

          {/* Welcome Text */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-[#101a42]">Welcome back</h2>
            <p className="mt-2 text-[#5a668f]">Enter your credentials to access your account</p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Error Message */}
            {error && (
              <div className="rounded-xl bg-red-100 border border-red-400 px-4 py-3 text-red-700 text-sm">
                {error}
              </div>
            )}

            {/* Role Selection */}
            <div>
              <label className="mb-2 block text-sm font-medium text-[#1b2448]">
                Login as
              </label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: "admin", label: "Admin", icon: "👤" },
                  { value: "teacher", label: "Teacher", icon: "👨‍🏫" },
                ].map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setFormData({ ...formData, role: option.value })}
                    className={`rounded-xl border p-3 text-center transition ${
                      formData.role === option.value
                        ? "border-[#4d64f4] bg-[#4d64f4] text-white shadow-[0_8px_20px_-12px_rgba(56,74,209,0.8)]"
                        : "border-[#dce3ff] bg-white text-[#5a668f] hover:border-[#b8c3ff]"
                    }`}
                  >
                    <span className="block text-lg">{option.icon}</span>
                    <span className="text-xs font-medium">{option.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-[#1b2448]"
              >
                Email Address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                className="w-full rounded-xl border border-[#dce3ff] bg-white px-4 py-3 text-[#1b2448] outline-none transition placeholder:text-[#9aa3d2] focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                required
              />
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-[#1b2448]"
                >
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-sm text-[#4d64f4] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-[#dce3ff] bg-white px-4 py-3 text-[#1b2448] outline-none transition placeholder:text-[#9aa3d2] focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                required
              />
            </div>

            {/* Remember Me */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="remember"
                className="h-4 w-4 rounded border-[#dce3ff] text-[#4d64f4] focus:ring-[#4d64f4]"
              />
              <label htmlFor="remember" className="text-sm text-[#5a668f]">
                Remember me for 30 days
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-xl bg-[#4d64f4] py-3.5 font-semibold text-white shadow-[0_14px_28px_-16px_rgba(56,74,209,0.9)] transition hover:bg-[#445ae6] hover:shadow-[0_20px_35px_-18px_rgba(56,74,209,0.9)] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg
                    className="h-5 w-5 animate-spin"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  Signing in...
                </span>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="my-6 flex items-center gap-4">
            <div className="h-px flex-1 bg-[#dce3ff]" />
            <span className="text-sm text-[#9aa3d2]">or</span>
            <div className="h-px flex-1 bg-[#dce3ff]" />
          </div>

          {/* Social Login */}
          <button className="flex w-full items-center justify-center gap-3 rounded-xl border border-[#dce3ff] bg-white py-3 font-medium text-[#1b2448] transition hover:border-[#b8c3ff] hover:bg-[#f9fbff]">
            <svg className="h-5 w-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Continue with Google
          </button>

          {/* Sign Up Link */}
          <p className="mt-8 text-center text-sm text-[#5a668f]">
            Don't have an account?{" "}
            <Link to="/register" className="font-medium text-[#4d64f4] hover:underline">
              Sign up for free
            </Link>
          </p>

          {/* Back to Home */}
          <div className="mt-6 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm text-[#5a668f] transition hover:text-[#4d64f4]"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              Back to Home
            </Link>
          </div>
        </div>
      </div>

      {/* Right Side - Decorative */}
      <div className="hidden lg:flex items-center justify-center bg-gradient-to-br from-[#22306d] via-[#3449a7] to-[#556df4] p-12">
        <div className="max-w-lg text-center text-white">
          <div className="mb-6 flex justify-center">
            <div className="relative">
              <div className="absolute -inset-4 rounded-full bg-white/10 blur-2xl" />
              <div className="relative rounded-full border border-white/20 bg-white/10 p-8 backdrop-blur-sm">
                <svg
                  className="h-24 w-24 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                  />
                </svg>
              </div>
            </div>
          </div>
          <h3 className="mb-4 text-3xl font-bold">
            Streamline Your Attendance Management
          </h3>
          <p className="text-lg text-white/80">
            Track attendance, manage teachers and students, generate reports - all from one powerful platform.
          </p>
          <div className="mt-10 flex justify-center gap-8">
            <div className="text-center">
              <p className="text-3xl font-bold">500+</p>
              <p className="text-sm text-white/70">Schools</p>
            </div>
            <div className="h-12 w-px bg-white/20" />
            <div className="text-center">
              <p className="text-3xl font-bold">50K+</p>
              <p className="text-sm text-white/70">Students</p>
            </div>
            <div className="h-12 w-px bg-white/20" />
            <div className="text-center">
              <p className="text-3xl font-bold">2K+</p>
              <p className="text-sm text-white/70">Teachers</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

