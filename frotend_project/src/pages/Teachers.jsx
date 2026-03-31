import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const API_URL = "http://localhost:5000/api/users";

const Teachers = () => {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  
  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  
  // Form states
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    subjects: "",
    assignedClass: ""
  });
  const [formLoading, setFormLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [activeTab, setActiveTab] = useState("view");

  // Fetch teachers
  const fetchTeachers = async () => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    
    if (!token || role !== "admin") {
      setError("Please login as admin to access teacher management");
      setLoading(false);
      return;
    }
    
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/teachers`, {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      
      if (response.status === 401 || response.status === 400) {
        setError("Session expired. Please login again.");
        setLoading(false);
        return;
      }
      
      if (response.ok) {
        const data = await response.json();
        setTeachers(data);
        setError("");
      } else {
        const data = await response.json();
        setError(data.message || "Failed to fetch teachers");
      }
    } catch (err) {
      setError("Error connecting to server");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  // Clear success message after 3 seconds
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  // Filter teachers by search
  const filteredTeachers = teachers.filter(teacher =>
    teacher.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    teacher.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    teacher.assignedClass?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle form input changes
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Open add modal
  const openAddModal = () => {
    setFormData({ name: "", email: "", password: "", subjects: "", assignedClass: "" });
    setShowAddModal(true);
    setActiveTab("add");
  };

  // Open edit modal
  const openEditModal = (teacher) => {
    setSelectedTeacher(teacher);
    setFormData({
      name: teacher.name || "",
      email: teacher.email || "",
      password: "",
      subjects: teacher.subjects?.join(", ") || "",
      assignedClass: teacher.assignedClass || ""
    });
    setShowEditModal(true);
    setActiveTab("edit");
  };

  // Open assign modal
  const openAssignModal = (teacher) => {
    setSelectedTeacher(teacher);
    setFormData({
      subjects: teacher.subjects?.join(", ") || "",
      assignedClass: teacher.assignedClass || ""
    });
    setShowAssignModal(true);
  };

  // Open delete modal
  const openDeleteModal = (teacher) => {
    setSelectedTeacher(teacher);
    setShowDeleteModal(true);
  };

  // Create teacher
  const handleCreateTeacher = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setError("");

    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    
    if (!token || role !== "admin") {
      setError("Please login as admin to create teachers");
      setFormLoading(false);
      return;
    }

    try {
      const subjectsArray = formData.subjects.split(",").map(s => s.trim()).filter(s => s);
      
      const response = await fetch(`${API_URL}/teachers`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          subjects: subjectsArray,
          assignedClass: formData.assignedClass
        })
      });

      const data = await response.json();

      if (response.ok) {
        setSuccessMessage("Teacher created successfully!");
        setShowAddModal(false);
        fetchTeachers();
        setActiveTab("view");
      } else {
        setError(data.message || `Failed to create teacher (${response.status})`);
      }
    } catch (err) {
      setError("Error connecting to server: " + err.message);
    } finally {
      setFormLoading(false);
    }
  };

  // Update teacher
  const handleUpdateTeacher = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      const subjectsArray = formData.subjects.split(",").map(s => s.trim()).filter(s => s);
      
      const response = await fetch(`${API_URL}/teachers/${selectedTeacher._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          subjects: subjectsArray,
          assignedClass: formData.assignedClass
        })
      });

      const data = await response.json();

      if (response.ok) {
        setSuccessMessage("Teacher updated successfully!");
        setShowEditModal(false);
        fetchTeachers();
        setActiveTab("view");
      } else {
        setError(data.message || "Failed to update teacher");
      }
    } catch (err) {
      setError("Error connecting to server");
    } finally {
      setFormLoading(false);
    }
  };

  // Assign class/subject
  const handleAssignClassSubject = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      const subjectsArray = formData.subjects.split(",").map(s => s.trim()).filter(s => s);
      
      const response = await fetch(`${API_URL}/teachers/${selectedTeacher._id}/assign`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          subjects: subjectsArray,
          assignedClass: formData.assignedClass
        })
      });

      const data = await response.json();

      if (response.ok) {
        setSuccessMessage("Class/Subject assigned successfully!");
        setShowAssignModal(false);
        fetchTeachers();
      } else {
        setError(data.message || "Failed to assign class/subject");
      }
    } catch (err) {
      setError("Error connecting to server");
    } finally {
      setFormLoading(false);
    }
  };

  // Delete teacher
  const handleDeleteTeacher = async () => {
    setFormLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      
      const response = await fetch(`${API_URL}/teachers/${selectedTeacher._id}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });

      if (response.ok) {
        setSuccessMessage("Teacher deleted successfully!");
        setShowDeleteModal(false);
        fetchTeachers();
      } else {
        const data = await response.json();
        setError(data.message || "Failed to delete teacher");
      }
    } catch (err) {
      setError("Error connecting to server");
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f7ff] p-6">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#101a42]">Teacher Management</h1>
            <p className="text-[#5a668f]">Manage teachers, assign classes and subjects</p>
          </div>
          <button
            onClick={openAddModal}
            className="rounded-xl bg-[#4d64f4] px-6 py-3 font-semibold text-white shadow-[0_14px_28px_-16px_rgba(56,74,209,0.9)] transition hover:bg-[#445ae6] hover:shadow-[0_20px_35px_-18px_rgba(56,74,209,0.9)]"
          >
            + Add Teacher
          </button>
        </div>

        {/* Success Message */}
        {successMessage && (
          <div className="mb-4 rounded-xl bg-green-100 border border-green-400 px-4 py-3 text-green-700">
            {successMessage}
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-4 rounded-xl bg-red-100 border border-red-400 px-4 py-3 text-red-700">
            {error}
          </div>
        )}

        {/* Tabs */}
        <div className="mb-6 flex gap-2">
          <button
            onClick={() => setActiveTab("view")}
            className={`rounded-xl px-6 py-2.5 font-medium transition ${
              activeTab === "view"
                ? "bg-[#4d64f4] text-white"
                : "bg-white text-[#5a668f] hover:bg-[#eef0fa]"
            }`}
          >
            View Teachers
          </button>
          <button
            onClick={openAddModal}
            className={`rounded-xl px-6 py-2.5 font-medium transition ${
              activeTab === "add"
                ? "bg-[#4d64f4] text-white"
                : "bg-white text-[#5a668f] hover:bg-[#eef0fa]"
            }`}
          >
            Add Teacher
          </button>
        </div>

        {/* Search */}
        <div className="mb-6">
          <input
            type="text"
            placeholder="Search teachers by name, email, or class..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-xl border border-[#dce3ff] bg-white px-4 py-3 text-[#1b2448] outline-none placeholder:text-[#9aa3d2] focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
          />
        </div>

        {/* Teachers Table */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#dce3ff] border-t-[#4d64f4]"></div>
          </div>
        ) : filteredTeachers.length === 0 ? (
          <div className="rounded-2xl border border-[#dce3ff] bg-white p-12 text-center">
            <div className="mb-4 flex justify-center">
              <div className="rounded-full bg-[#f4f7ff] p-4">
                <svg className="h-12 w-12 text-[#9aa3d2]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
            </div>
            <h3 className="text-lg font-semibold text-[#101a42]">No teachers found</h3>
            <p className="text-[#5a668f]"> started by adding aGet new teacher</p>
            <button
              onClick={openAddModal}
              className="mt-4 rounded-xl bg-[#4d64f4] px-6 py-2.5 font-semibold text-white transition hover:bg-[#445ae6]"
            >
              Add First Teacher
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-[#dce3ff] bg-white">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#dce3ff] bg-[#f9fbff]">
                  <th className="px-6 py-4 text-left text-sm font-semibold text-[#101a42]">Name</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-[#101a42]">Email</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-[#101a42]">Assigned Class</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-[#101a42]">Subjects</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-[#101a42]">Created At</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-[#101a42]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTeachers.map((teacher, index) => (
                  <tr key={teacher._id} className={`border-b border-[#dce3ff] ${index % 2 === 0 ? "bg-white" : "bg-[#f9fbff]"}`}>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#4d64f4] text-white font-semibold">
                          {teacher.name?.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-medium text-[#101a42]">{teacher.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-[#5a668f]">{teacher.email || "N/A"}</td>
                    <td className="px-6 py-4 text-[#5a668f]">
                      {teacher.assignedClass ? (
                        <span className="rounded-full bg-[#eef0fa] px-3 py-1 text-xs font-medium text-[#4d64f4]">
                          {teacher.assignedClass}
                        </span>
                      ) : (
                        <span className="text-[#9aa3d2]">Not assigned</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {teacher.subjects?.length > 0 ? (
                          teacher.subjects.map((subject, i) => (
                            <span key={i} className="rounded-full bg-[#eef0fa] px-2 py-0.5 text-xs font-medium text-[#4d64f4]">
                              {subject}
                            </span>
                          ))
                        ) : (
                          <span className="text-[#9aa3d2] text-sm">No subjects</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-[#5a668f]">
                      {new Date(teacher.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => openEditModal(teacher)}
                          className="rounded-lg bg-[#eef0fa] p-2 text-[#4d64f4] transition hover:bg-[#dce3ff]"
                          title="Edit Teacher"
                        >
                          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => openAssignModal(teacher)}
                          className="rounded-lg bg-[#eef0fa] p-2 text-[#4d64f4] transition hover:bg-[#dce3ff]"
                          title="Assign Class/Subject"
                        >
                          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                          </svg>
                        </button>
                        <button
                          onClick={() => openDeleteModal(teacher)}
                          className="rounded-lg bg-red-50 p-2 text-red-500 transition hover:bg-red-100"
                          title="Delete Teacher"
                        >
                          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Add Teacher Modal */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-bold text-[#101a42]">Add New Teacher</h2>
                <button
                  onClick={() => { setShowAddModal(false); setActiveTab("view"); }}
                  className="rounded-lg p-1 text-[#5a668f] hover:bg-[#f4f7ff]"
                >
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <form onSubmit={handleCreateTeacher} className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#1b2448]">Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="Enter teacher name"
                    className="w-full rounded-xl border border-[#dce3ff] px-4 py-3 text-[#1b2448] outline-none placeholder:text-[#9aa3d2] focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#1b2448]">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="Enter teacher email"
                    className="w-full rounded-xl border border-[#dce3ff] px-4 py-3 text-[#1b2448] outline-none placeholder:text-[#9aa3d2] focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#1b2448]">Password</label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    placeholder="Enter password"
                    className="w-full rounded-xl border border-[#dce3ff] px-4 py-3 text-[#1b2448] outline-none placeholder:text-[#9aa3d2] focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#1b2448]">Assigned Class</label>
                  <input
                    type="text"
                    name="assignedClass"
                    value={formData.assignedClass}
                    onChange={handleChange}
                    placeholder="e.g., Class 10-A"
                    className="w-full rounded-xl border border-[#dce3ff] px-4 py-3 text-[#1b2448] outline-none placeholder:text-[#9aa3d2] focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#1b2448]">Subjects (comma separated)</label>
                  <input
                    type="text"
                    name="subjects"
                    value={formData.subjects}
                    onChange={handleChange}
                    placeholder="e.g., Mathematics, Physics, Chemistry"
                    className="w-full rounded-xl border border-[#dce3ff] px-4 py-3 text-[#1b2448] outline-none placeholder:text-[#9aa3d2] focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => { setShowAddModal(false); setActiveTab("view"); }}
                    className="flex-1 rounded-xl border border-[#dce3ff] py-3 font-semibold text-[#5a668f] transition hover:bg-[#f4f7ff]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={formLoading}
                    className="flex-1 rounded-xl bg-[#4d64f4] py-3 font-semibold text-white shadow-[0_14px_28px_-16px_rgba(56,74,209,0.9)] transition hover:bg-[#445ae6] disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {formLoading ? "Creating..." : "Create Teacher"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Edit Teacher Modal */}
        {showEditModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-bold text-[#101a42]">Edit Teacher</h2>
                <button
                  onClick={() => { setShowEditModal(false); setActiveTab("view"); }}
                  className="rounded-lg p-1 text-[#5a668f] hover:bg-[#f4f7ff]"
                >
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <form onSubmit={handleUpdateTeacher} className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#1b2448]">Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="Enter teacher name"
                    className="w-full rounded-xl border border-[#dce3ff] px-4 py-3 text-[#1b2448] outline-none placeholder:text-[#9aa3d2] focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#1b2448]">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="Enter teacher email"
                    className="w-full rounded-xl border border-[#dce3ff] px-4 py-3 text-[#1b2448] outline-none placeholder:text-[#9aa3d2] focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#1b2448]">New Password (leave blank to keep current)</label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter new password"
                    className="w-full rounded-xl border border-[#dce3ff] px-4 py-3 text-[#1b2448] outline-none placeholder:text-[#9aa3d2] focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#1b2448]">Assigned Class</label>
                  <input
                    type="text"
                    name="assignedClass"
                    value={formData.assignedClass}
                    onChange={handleChange}
                    placeholder="e.g., Class 10-A"
                    className="w-full rounded-xl border border-[#dce3ff] px-4 py-3 text-[#1b2448] outline-none placeholder:text-[#9aa3d2] focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#1b2448]">Subjects (comma separated)</label>
                  <input
                    type="text"
                    name="subjects"
                    value={formData.subjects}
                    onChange={handleChange}
                    placeholder="e.g., Mathematics, Physics, Chemistry"
                    className="w-full rounded-xl border border-[#dce3ff] px-4 py-3 text-[#1b2448] outline-none placeholder:text-[#9aa3d2] focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => { setShowEditModal(false); setActiveTab("view"); }}
                    className="flex-1 rounded-xl border border-[#dce3ff] py-3 font-semibold text-[#5a668f] transition hover:bg-[#f4f7ff]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={formLoading}
                    className="flex-1 rounded-xl bg-[#4d64f4] py-3 font-semibold text-white shadow-[0_14px_28px_-16px_rgba(56,74,209,0.9)] transition hover:bg-[#445ae6] disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {formLoading ? "Updating..." : "Update Teacher"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Assign Class/Subject Modal */}
        {showAssignModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-bold text-[#101a42]">Assign Class/Subject</h2>
                <button
                  onClick={() => setShowAssignModal(false)}
                  className="rounded-lg p-1 text-[#5a668f] hover:bg-[#f4f7ff]"
                >
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <p className="mb-4 text-[#5a668f]">
                Assigning to: <span className="font-semibold text-[#101a42]">{selectedTeacher?.name}</span>
              </p>
              <form onSubmit={handleAssignClassSubject} className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#1b2448]">Assigned Class</label>
                  <input
                    type="text"
                    name="assignedClass"
                    value={formData.assignedClass}
                    onChange={handleChange}
                    placeholder="e.g., Class 10-A"
                    className="w-full rounded-xl border border-[#dce3ff] px-4 py-3 text-[#1b2448] outline-none placeholder:text-[#9aa3d2] focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#1b2448]">Subjects (comma separated)</label>
                  <input
                    type="text"
                    name="subjects"
                    value={formData.subjects}
                    onChange={handleChange}
                    placeholder="e.g., Mathematics, Physics, Chemistry"
                    className="w-full rounded-xl border border-[#dce3ff] px-4 py-3 text-[#1b2448] outline-none placeholder:text-[#9aa3d2] focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAssignModal(false)}
                    className="flex-1 rounded-xl border border-[#dce3ff] py-3 font-semibold text-[#5a668f] transition hover:bg-[#f4f7ff]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={formLoading}
                    className="flex-1 rounded-xl bg-[#4d64f4] py-3 font-semibold text-white shadow-[0_14px_28px_-16px_rgba(56,74,209,0.9)] transition hover:bg-[#445ae6] disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {formLoading ? "Assigning..." : "Assign"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-bold text-[#101a42]">Delete Teacher</h2>
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="rounded-lg p-1 text-[#5a668f] hover:bg-[#f4f7ff]"
                >
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="mb-6 text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
                  <svg className="h-8 w-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <p className="text-[#5a668f]">
                  Are you sure you want to delete <span className="font-semibold text-[#101a42]">{selectedTeacher?.name}</span>?
                </p>
                <p className="mt-2 text-sm text-red-500">This action cannot be undone.</p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 rounded-xl border border-[#dce3ff] py-3 font-semibold text-[#5a668f] transition hover:bg-[#f4f7ff]"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteTeacher}
                  disabled={formLoading}
                  className="flex-1 rounded-xl bg-red-500 py-3 font-semibold text-white shadow-[0_14px_28px_-16px_rgba(220,38,38,0.9)] transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {formLoading ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Teachers;

