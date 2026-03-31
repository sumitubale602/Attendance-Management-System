import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_URL = "http://localhost:5000/api/auth";

const Register = () => {
  const navigate = useNavigate();
  const [adminExists, setAdminExists] = useState(null);
  const [formData, setFormData] = useState({
    // Personal Info
    firstName: "",
    middleName: "",
    lastName: "",
    dateOfBirth: "",
    gender: "",
    // Contact Info
    email: "",
    phone: "",
    alternatePhone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    // Professional Info
    qualification: "",
    subject: "",
    teachingClass: "",
    // Account
    password: "",
    confirmPassword: "",
    agreeTerms: false,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Check if admin exists on mount
  useEffect(() => {
    const checkAdminStatus = async () => {
      try {
        const response = await fetch(`${API_URL}/admin-status`);
        const data = await response.json();
        setAdminExists(data.adminExists);
      } catch (err) {
        console.error("Error checking admin status:", err);
        setAdminExists(false);
      }
    };
    checkAdminStatus();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match!");
      return;
    }

    setIsLoading(true);
    setError("");
    
    try {
      const fullName = `${formData.firstName} ${formData.middleName} ${formData.lastName}`.trim();
      
      // If no admin exists, register as admin; otherwise register as teacher
      const role = adminExists ? "teacher" : "admin";
      
      const response = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: fullName,
          email: formData.email,
          password: formData.password,
          role: role,
          subject: formData.subject,
          className: formData.teachingClass
        }),
      });

      const data = await response.json();

      if (response.ok) {
        if (role === "admin") {
          alert("Admin account created successfully! Please login.");
          navigate("/login");
        } else {
          alert("Registration successful! Please login.");
          navigate("/login");
        }
      } else {
        setError(data.message || "Registration failed");
      }
    } catch (err) {
      setError("Error connecting to server");
    } finally {
      setIsLoading(false);
    }
  };

  // Show loading while checking admin status
  if (adminExists === null) {
    return (
      <div className="min-h-screen bg-[#f4f7ff] flex items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#dce3ff] border-t-[#4d64f4]"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f7ff] p-4 py-8">
      <div className="mx-auto max-w-3xl">
        {/* Header */}
        <div className="mb-6 text-center">
          <Link to="/" className="inline-flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#4d64f4] text-2xl font-bold text-white shadow-[0_14px_28px_-16px_rgba(56,74,209,0.9)]">
              S
            </span>
            <div className="text-left">
              <h1 className="text-xl font-bold text-[#101a42]">SPPU</h1>
              <p className="text-xs text-[#6b7cb5]">Attendance Management</p>
            </div>
          </Link>
        </div>

        {/* Welcome Text */}
        <div className="mb-6 text-center">
          <h2 className="text-3xl font-bold text-[#101a42]">
            {adminExists ? "Teachers Register" : "Admin Registration"}
          </h2>
          <p className="mt-2 text-[#5a668f]">
            {adminExists 
              ? "Complete your profile to create your account" 
              : "Create the first admin account for your institution"}
          </p>
        </div>

        {/* Info Box */}
        {error && (
          <div className="mb-6 rounded-xl bg-red-100 border border-red-400 px-4 py-3 text-red-700">
            {error}
          </div>
        )}

        {!adminExists && (
          <div className="mb-6 rounded-xl bg-gradient-to-r from-[#4d64f4]/10 to-[#6366f1]/10 border border-[#4d64f4]/20 p-4">
            <div className="flex items-start gap-3">
              <span className="text-xl">🔐</span>
              <div>
                <p className="text-sm font-medium text-[#1b2448]">First Admin Account</p>
                <p className="text-xs text-[#5a668f] mt-1">
                  You are creating the main admin account. This account will have full control over the attendance system.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Register Form */}
        <form onSubmit={handleSubmit} className="rounded-3xl border border-[#dce3ff] bg-white p-6 shadow-[0_20px_45px_-30px_rgba(19,39,92,0.45)]">
          
          {/* Personal Information */}
          <div className="mb-6">
            <h3 className="mb-4 text-lg font-semibold text-[#1b2448]">Personal Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label htmlFor="firstName" className="mb-1.5 block text-sm font-medium text-[#1b2448]">
                  First Name *
                </label>
                <input
                  type="text"
                  id="firstName"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  placeholder="First name"
                  className="w-full rounded-xl border border-[#dce3ff] bg-white px-4 py-2.5 text-[#1b2448] outline-none transition placeholder:text-[#9aa3d2] focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                  required
                />
              </div>
              <div>
                <label htmlFor="middleName" className="mb-1.5 block text-sm font-medium text-[#1b2448]">
                  Middle Name
                </label>
                <input
                  type="text"
                  id="middleName"
                  name="middleName"
                  value={formData.middleName}
                  onChange={handleChange}
                  placeholder="Middle name"
                  className="w-full rounded-xl border border-[#dce3ff] bg-white px-4 py-2.5 text-[#1b2448] outline-none transition placeholder:text-[#9aa3d2] focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                />
              </div>
              <div>
                <label htmlFor="lastName" className="mb-1.5 block text-sm font-medium text-[#1b2448]">
                  Last Name *
                </label>
                <input
                  type="text"
                  id="lastName"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  placeholder="Last name"
                  className="w-full rounded-xl border border-[#dce3ff] bg-white px-4 py-2.5 text-[#1b2448] outline-none transition placeholder:text-[#9aa3d2] focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                  required
                />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="dateOfBirth" className="mb-1.5 block text-sm font-medium text-[#1b2448]">
                  Date of Birth *
                </label>
                <input
                  type="date"
                  id="dateOfBirth"
                  name="dateOfBirth"
                  value={formData.dateOfBirth}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-[#dce3ff] bg-white px-4 py-2.5 text-[#1b2448] outline-none transition focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                  required
                />
              </div>
              <div>
                <label htmlFor="gender" className="mb-1.5 block text-sm font-medium text-[#1b2448]">
                  Gender *
                </label>
                <select
                  id="gender"
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-[#dce3ff] bg-white px-4 py-2.5 text-[#1b2448] outline-none transition focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                  required
                >
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="mb-6 border-t border-[#e8ecff] pt-6">
            <h3 className="mb-4 text-lg font-semibold text-[#1b2448]">Contact Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-[#1b2448]">
                  Email Address *
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="teacher@school.com"
                  className="w-full rounded-xl border border-[#dce3ff] bg-white px-4 py-2.5 text-[#1b2448] outline-none transition placeholder:text-[#9aa3d2] focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                  required
                />
              </div>
              <div>
                <label htmlFor="phone" className="mb-1.5 block text-sm font-medium text-[#1b2448]">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-xl border border-[#dce3ff] bg-white px-4 py-2.5 text-[#1b2448] outline-none transition placeholder:text-[#9aa3d2] focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                  required
                />
              </div>
            </div>

            <div className="mt-4">
              <label htmlFor="alternatePhone" className="mb-1.5 block text-sm font-medium text-[#1b2448]">
                Alternate Phone Number
              </label>
              <input
                type="tel"
                id="alternatePhone"
                name="alternatePhone"
                value={formData.alternatePhone}
                onChange={handleChange}
                placeholder="+91 98765 43210"
                className="w-full rounded-xl border border-[#dce3ff] bg-white px-4 py-2.5 text-[#1b2448] outline-none transition placeholder:text-[#9aa3d2] focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
              />
            </div>

            <div className="mt-4">
              <label htmlFor="address" className="mb-1.5 block text-sm font-medium text-[#1b2448]">
                Full Address *
              </label>
              <textarea
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Flat No., Building Name, Street Name"
                rows={2}
                className="w-full rounded-xl border border-[#dce3ff] bg-white px-4 py-2.5 text-[#1b2448] outline-none transition placeholder:text-[#9aa3d2] focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                required
              />
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label htmlFor="city" className="mb-1.5 block text-sm font-medium text-[#1b2448]">
                  City *
                </label>
                <input
                  type="text"
                  id="city"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="City"
                  className="w-full rounded-xl border border-[#dce3ff] bg-white px-4 py-2.5 text-[#1b2448] outline-none transition placeholder:text-[#9aa3d2] focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                  required
                />
              </div>
              <div>
                <label htmlFor="state" className="mb-1.5 block text-sm font-medium text-[#1b2448]">
                  State *
                </label>
                <select
                  id="state"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-[#dce3ff] bg-white px-4 py-2.5 text-[#1b2448] outline-none transition focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                  required
                >
                  <option value="">Select State</option>
                  <option value="maharashtra">Maharashtra</option>
                  <option value="gujarat">Gujarat</option>
                  <option value="karnataka">Karnataka</option>
                  <option value="tamil-nadu">Tamil Nadu</option>
                  <option value="telangana">Telangana</option>
                  <option value="delhi">Delhi</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label htmlFor="pincode" className="mb-1.5 block text-sm font-medium text-[#1b2448]">
                  Pincode *
                </label>
                <input
                  type="text"
                  id="pincode"
                  name="pincode"
                  value={formData.pincode}
                  onChange={handleChange}
                  placeholder="411001"
                  className="w-full rounded-xl border border-[#dce3ff] bg-white px-4 py-2.5 text-[#1b2448] outline-none transition placeholder:text-[#9aa3d2] focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                  required
                />
              </div>
            </div>
          </div>

          {/* Professional Information */}
          <div className="mb-6 border-t border-[#e8ecff] pt-6">
            <h3 className="mb-4 text-lg font-semibold text-[#1b2448]">Professional Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="qualification" className="mb-1.5 block text-sm font-medium text-[#1b2448]">
                  Qualification *
                </label>
                <select
                  id="qualification"
                  name="qualification"
                  value={formData.qualification}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-[#dce3ff] bg-white px-4 py-2.5 text-[#1b2448] outline-none transition focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                  required
                >
                  <option value="">Select Qualification</option>
                  <option value="b-ed">B.Ed</option>
                  <option value="m-ed">M.Ed</option>
                  <option value="ba-bed">B.A B.Ed</option>
                  <option value="ma-bed">M.A B.Ed</option>
                  <option value="bsc-bed">B.Sc B.Ed</option>
                  <option value="bsc-msc">B.Sc M.Sc</option>
                  <option value="ba-ma">B.A M.A</option>
                  <option value="be-dled">B.E D.El.Ed</option>
                  <option value="bed-dled">D.El.Ed B.Ed</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label htmlFor="subject" className="mb-1.5 block text-sm font-medium text-[#1b2448]">
                  Subject *
                </label>
                <select
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-[#dce3ff] bg-white px-4 py-2.5 text-[#1b2448] outline-none transition focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                  required
                >
                  <option value="">Select Subject</option>
                  <optgroup label="Computer Science">
                    <option value="computer-science">Computer Science</option>
                    <option value="information-technology">Information Technology</option>
                    <option value="programming">Programming</option>
                    <option value="web-development">Web Development</option>
                    <option value="database">Database Management</option>
                  </optgroup>
                  <optgroup label="Science">
                    <option value="physics">Physics</option>
                    <option value="chemistry">Chemistry</option>
                    <option value="biology">Biology</option>
                  </optgroup>
                  <optgroup label="Commerce">
                    <option value="accounts">Accounts</option>
                    <option value="commerce">Commerce</option>
                    <option value="economics">Economics</option>
                  </optgroup>
                  <optgroup label="Arts">
                    <option value="mathematics">Mathematics</option>
                    <option value="english">English</option>
                    <option value="marathi">Marathi</option>
                    <option value="hindi">Hindi</option>
                    <option value="history">History</option>
                    <option value="geography">Geography</option>
                  </optgroup>
                </select>
              </div>
            </div>

            <div className="mt-4">
              <label htmlFor="teachingClass" className="mb-1.5 block text-sm font-medium text-[#1b2448]">
                Class to Teach *
              </label>
              <select
                id="teachingClass"
                name="teachingClass"
                value={formData.teachingClass}
                onChange={handleChange}
                className="w-full rounded-xl border border-[#dce3ff] bg-white px-4 py-2.5 text-[#1b2448] outline-none transition focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                required
              >
                <option value="">Select Class</option>
                <optgroup label="Computer Degree Courses">
                  <option value="bsc-cs-1st">B.Sc CS - First Year</option>
                  <option value="bsc-cs-2nd">B.Sc CS - Second Year</option>
                  <option value="bsc-cs-3rd">B.Sc CS - Third Year</option>
                  <option value="bsc-it-1st">B.Sc IT - First Year</option>
                  <option value="bsc-it-2nd">B.Sc IT - Second Year</option>
                  <option value="bsc-it-3rd">B.Sc IT - Third Year</option>
                  <option value="bca-1st">BCA - First Year</option>
                  <option value="bca-2nd">BCA - Second Year</option>
                  <option value="bca-3rd">BCA - Third Year</option>
                  <option value="mca-1st">MCA - First Year</option>
                  <option value="mca-2nd">MCA - Second Year</option>
                  <option value="mca-3rd">MCA - Third Year</option>
                  <option value="bsc-ds-1st">B.Sc Data Science - First Year</option>
                  <option value="bsc-ds-2nd">B.Sc Data Science - Second Year</option>
                  <option value="bsc-ds-3rd">B.Sc Data Science - Third Year</option>
                  <option value="bsc-ai-1st">B.Sc AI - First Year</option>
                  <option value="bsc-ai-2nd">B.Sc AI - Second Year</option>
                  <option value="bsc-ai-3rd">B.Sc AI - Third Year</option>
                  <option value="bsc-cyber-1st">B.Sc Cyber Security - First Year</option>
                  <option value="bsc-cyber-2nd">B.Sc Cyber Security - Second Year</option>
                  <option value="bsc-cyber-3rd">B.Sc Cyber Security - Third Year</option>
                  <option value="bsc-cc-1st">B.Sc Cloud Computing - First Year</option>
                  <option value="bsc-cc-2nd">B.Sc Cloud Computing - Second Year</option>
                  <option value="bsc-cc-3rd">B.Sc Cloud Computing - Third Year</option>
                  <option value="bsc-ai-ml-1st">B.Sc AI & ML - First Year</option>
                  <option value="bsc-ai-ml-2nd">B.Sc AI & ML - Second Year</option>
                  <option value="bsc-ai-ml-3rd">B.Sc AI & ML - Third Year</option>
                </optgroup>
                <optgroup label="School Classes">
                  <option value="class-5">Class 5</option>
                  <option value="class-6">Class 6</option>
                  <option value="class-7">Class 7</option>
                  <option value="class-8">Class 8</option>
                  <option value="class-9">Class 9</option>
                  <option value="class-10">Class 10</option>
                  <option value="class-11">Class 11</option>
                  <option value="class-12">Class 12</option>
                </optgroup>
              </select>
            </div>
          </div>

          {/* Account Security */}
          <div className="mb-6 border-t border-[#e8ecff] pt-6">
            <h3 className="mb-4 text-lg font-semibold text-[#1b2448]">Account Security</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-[#1b2448]">
                  Password *
                </label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Create a password"
                  className="w-full rounded-xl border border-[#dce3ff] bg-white px-4 py-2.5 text-[#1b2448] outline-none transition placeholder:text-[#9aa3d2] focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                  required
                  minLength={6}
                />
              </div>
              <div>
                <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-medium text-[#1b2448]">
                  Confirm Password *
                </label>
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm your password"
                  className="w-full rounded-xl border border-[#dce3ff] bg-white px-4 py-2.5 text-[#1b2448] outline-none transition placeholder:text-[#9aa3d2] focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                  required
                />
              </div>
            </div>
          </div>

          {/* Terms Checkbox */}
          <div className="mb-6 flex items-start gap-2">
            <input
              type="checkbox"
              id="agreeTerms"
              name="agreeTerms"
              checked={formData.agreeTerms}
              onChange={(e) => setFormData({ ...formData, agreeTerms: e.target.checked })}
              className="mt-1 h-4 w-4 rounded border-[#dce3ff] text-[#4d64f4] focus:ring-[#4d64f4]"
              required
            />
            <label htmlFor="agreeTerms" className="text-sm text-[#5a668f]">
              I agree to the{" "}
              <Link to="/terms" className="text-[#4d64f4] hover:underline">Terms of Service</Link>{" "}
              and{" "}
              <Link to="/privacy" className="text-[#4d64f4] hover:underline">Privacy Policy</Link>
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading || !formData.agreeTerms}
            className="w-full rounded-xl bg-[#4d64f4] py-3.5 font-semibold text-white shadow-[0_14px_28px_-16px_rgba(56,74,209,0.9)] transition hover:bg-[#445ae6] hover:shadow-[0_20px_35px_-18px_rgba(56,74,209,0.9)] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Creating Account...
              </span>
            ) : (
              "Create Account"
            )}
          </button>

          {/* Login Link */}
          <p className="mt-6 text-center text-sm text-[#5a668f]">
            Already have an account?{" "}
            <Link to="/login" className="font-medium text-[#4d64f4] hover:underline">
              Sign in
            </Link>
          </p>

          {/* Back to Home */}
          <div className="mt-4 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm text-[#5a668f] transition hover:text-[#4d64f4]"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to Home
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;

