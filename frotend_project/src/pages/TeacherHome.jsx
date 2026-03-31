import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

// Helper function to format class values to readable text
const formatClassName = (classValue) => {
  if (!classValue) return "Not Assigned";
  
  const classMap = {
    "bsc-cs-1st": "B.Sc CS - First Year",
    "bsc-cs-2nd": "B.Sc CS - Second Year",
    "bsc-cs-3rd": "B.Sc CS - Third Year",
    "bsc-it-1st": "B.Sc IT - First Year",
    "bsc-it-2nd": "B.Sc IT - Second Year",
    "bsc-it-3rd": "B.Sc IT - Third Year",
    "bca-1st": "BCA - First Year",
    "bca-2nd": "BCA - Second Year",
    "bca-3rd": "BCA - Third Year",
    "mca-1st": "MCA - First Year",
    "mca-2nd": "MCA - Second Year",
    "mca-3rd": "MCA - Third Year",
    "bsc-ds-1st": "B.Sc Data Science - First Year",
    "bsc-ds-2nd": "B.Sc Data Science - Second Year",
    "bsc-ds-3rd": "B.Sc Data Science - Third Year",
    "bsc-ai-1st": "B.Sc AI - First Year",
    "bsc-ai-2nd": "B.Sc AI - Second Year",
    "bsc-ai-3rd": "B.Sc AI - Third Year",
    "bsc-cyber-1st": "B.Sc Cyber Security - First Year",
    "bsc-cyber-2nd": "B.Sc Cyber Security - Second Year",
    "bsc-cyber-3rd": "B.Sc Cyber Security - Third Year",
    "bsc-cc-1st": "B.Sc Cloud Computing - First Year",
    "bsc-cc-2nd": "B.Sc Cloud Computing - Second Year",
    "bsc-cc-3rd": "B.Sc Cloud Computing - Third Year",
    "bsc-ai-ml-1st": "B.Sc AI & ML - First Year",
    "bsc-ai-ml-2nd": "B.Sc AI & ML - Second Year",
    "bsc-ai-ml-3rd": "B.Sc AI & ML - Third Year",
    "class-5": "Class 5",
    "class-6": "Class 6",
    "class-7": "Class 7",
    "class-8": "Class 8",
    "class-9": "Class 9",
    "class-10": "Class 10",
    "class-11": "Class 11",
    "class-12": "Class 12",
  };
  
  return classMap[classValue] || classValue;
};

// Helper function to format subject values to readable text
const formatSubject = (subjectValue) => {
  if (!subjectValue) return "Not Assigned";
  
  const subjectMap = {
    "computer-science": "Computer Science",
    "information-technology": "Information Technology",
    "programming": "Programming",
    "web-development": "Web Development",
    "database": "Database Management",
    "physics": "Physics",
    "chemistry": "Chemistry",
    "biology": "Biology",
    "accounts": "Accounts",
    "commerce": "Commerce",
    "economics": "Economics",
    "mathematics": "Mathematics",
    "english": "English",
    "marathi": "Marathi",
    "hindi": "Hindi",
    "history": "History",
    "geography": "Geography",
  };
  
  return subjectMap[subjectValue] || subjectValue;
};

const TeacherHome = () => {
  const navigate = useNavigate();
  const [teacherData, setTeacherData] = useState(null);
  const [students, setStudents] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [newStudent, setNewStudent] = useState({
    name: "",
    rollNumber: "",
    email: "",
    phone: "",
  });

  useEffect(() => {
    // Get teacher data from localStorage
    const storedTeacher = localStorage.getItem('teacherData');
    if (storedTeacher) {
      setTeacherData(JSON.parse(storedTeacher));
    } else {
      // If no teacher data, redirect to register
      navigate("/register");
    }

    // Get students from localStorage
    const storedStudents = localStorage.getItem('students');
    if (storedStudents) {
      setStudents(JSON.parse(storedStudents));
    }
  }, [navigate]);

  const handleAddStudent = (e) => {
    e.preventDefault();
    
    const studentWithDate = {
      ...newStudent,
      id: Date.now(),
      dateAdded: new Date().toISOString(),
      attendance: []
    };
    
    const updatedStudents = [...students, studentWithDate];
    setStudents(updatedStudents);
    localStorage.setItem('students', JSON.stringify(updatedStudents));
    
    setShowAddModal(false);
    setNewStudent({ name: "", rollNumber: "", email: "", phone: "" });
  };

  const toggleAttendance = (studentId, status) => {
    const today = new Date().toISOString().split('T')[0];
    
    const updatedStudents = students.map(student => {
      if (student.id === studentId) {
        const existingAttendance = student.attendance || [];
        const todayAttendanceIndex = existingAttendance.findIndex(a => a.date === today);
        
        let newAttendance;
        if (todayAttendanceIndex >= 0) {
          // Update existing attendance for today
          newAttendance = [...existingAttendance];
          newAttendance[todayAttendanceIndex] = { date: today, status };
        } else {
          // Add new attendance for today
          newAttendance = [...existingAttendance, { date: today, status }];
        }
        
        return { ...student, attendance: newAttendance };
      }
      return student;
    });
    
    setStudents(updatedStudents);
    localStorage.setItem('students', JSON.stringify(updatedStudents));
  };

  const getTodayAttendance = (student) => {
    const today = new Date().toISOString().split('T')[0];
    const attendance = student.attendance?.find(a => a.date === today);
    return attendance?.status || null;
  };

  const getAttendanceStats = () => {
    const present = students.filter(s => getTodayAttendance(s) === 'present').length;
    const absent = students.filter(s => getTodayAttendance(s) === 'absent').length;
    return { present, absent, total: students.length };
  };

  if (!teacherData) {
    return (
      <div className="min-h-screen bg-[#f4f7ff] flex items-center justify-center">
        <p className="text-[#1b2448]">Loading...</p>
      </div>
    );
  }

  const stats = getAttendanceStats();

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_15%_20%,rgba(100,116,255,0.25),transparent_38%),radial-gradient(circle_at_85%_5%,rgba(56,189,248,0.22),transparent_32%),linear-gradient(160deg,#f5f7ff_0%,#eef3ff_45%,#f8fbff_100%)] px-4 py-5 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-[1250px] overflow-hidden rounded-[34px] border border-white/60 bg-white/70 shadow-[0_35px_80px_-42px_rgba(25,42,105,0.45)] backdrop-blur-md">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e3e9ff] px-5 py-4 sm:px-8 sm:py-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#6b7cb5]">
              Teacher Portal
            </p>
            <h1 className="text-xl font-bold text-[#101a42] sm:text-2xl">
              Welcome, {teacherData.name || 'Teacher'}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="rounded-xl border border-[#d7defb] bg-white px-4 py-2 text-sm font-medium text-[#2f3d78] transition hover:border-[#bcc8f8] hover:bg-[#f9fbff]"
            >
              Home
            </Link>
            <button
              onClick={() => {
                localStorage.removeItem('teacherData');
                navigate("/");
              }}
              className="rounded-xl border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
            >
              Logout
            </button>
          </div>
        </header>

        <main className="px-5 py-6 sm:px-8 sm:py-8">
          {/* Teacher Info Card */}
          <section className="mb-6 rounded-3xl bg-gradient-to-br from-[#22306d] via-[#3449a7] to-[#556df4] p-6 text-white sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-[#c9d2ff]">
                  My Profile
                </p>
                <h2 className="mt-3 text-2xl font-bold">
                  {teacherData.name || 'Teacher'}
                </h2>
                <div className="mt-4 space-y-2 text-sm text-[#dde4ff]">
                  <p>📧 {teacherData.email || 'N/A'}</p>
                  <p>📱 {teacherData.phone || 'N/A'}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="rounded-xl bg-white/10 px-4 py-2">
                  <p className="text-xs text-[#c9d2ff]">Subject</p>
                  <p className="font-semibold">{formatSubject(teacherData.subjects?.[0])}</p>
                </div>
                <div className="mt-2 rounded-xl bg-white/10 px-4 py-2">
                  <p className="text-xs text-[#c9d2ff]">Class</p>
                  <p className="font-semibold">{formatClassName(teacherData.teachingClass)}</p>
                </div>
              </div>
            </div>
          </section>

          {/* Stats and Actions */}
          <section className="mb-6 grid gap-4 md:grid-cols-6">
            <div className="rounded-2xl border border-[#dde5ff] bg-white p-4">
              <p className="text-sm text-[#5a668f]">Total Students</p>
              <p className="text-2xl font-bold text-[#1b2448]">{stats.total}</p>
            </div>
            <div className="rounded-2xl border border-[#dde5ff] bg-green-50 p-4">
              <p className="text-sm text-green-700">Present Today</p>
              <p className="text-2xl font-bold text-green-600">{stats.present}</p>
            </div>
            <div className="rounded-2xl border border-[#dde5ff] bg-red-50 p-4">
              <p className="text-sm text-red-700">Absent Today</p>
              <p className="text-2xl font-bold text-red-600">{stats.absent}</p>
            </div>
            <div className="flex items-center">
              <button
                onClick={() => setShowAddModal(true)}
                className="w-full rounded-xl bg-[#4d64f4] px-4 py-3 text-sm font-semibold text-white shadow-[0_14px_28px_-16px_rgba(56,74,209,0.9)] transition hover:bg-[#445ae6]"
              >
                + Add New Student
              </button>
            </div>
            <div className="flex items-center">
              <button
                onClick={() => document.getElementById('student-list-section').scrollIntoView({ behavior: 'smooth' })}
                className="w-full rounded-xl border border-[#d7defb] bg-white px-4 py-3 text-sm font-medium text-[#2f3d78] transition hover:border-[#bcc8f8] hover:bg-[#f9fbff]"
              >
                Total Students
              </button>
            </div>
            <div className="flex items-center">
              <button
                onClick={() => document.getElementById('attendance-section').scrollIntoView({ behavior: 'smooth' })}
                className="w-full rounded-xl border border-[#d7defb] bg-white px-4 py-3 text-sm font-medium text-[#2f3d78] transition hover:border-[#bcc8f8] hover:bg-[#f9fbff]"
              >
                Student Attendance
              </button>
            </div>
            <div className="flex items-center">
              <Link
                to="/attendance-report"
                className="w-full rounded-xl border border-[#d7defb] bg-white px-4 py-3 text-sm font-medium text-[#2f3d78] transition hover:border-[#bcc8f8] hover:bg-[#f9fbff] text-center"
              >
                View Reports
              </Link>
            </div>
          </section> REPLACE

          {/* Student Attendance Section */}
          <section id="attendance-section" className="mb-6 rounded-3xl border border-[#dde5ff] bg-white p-5 sm:p-6">
            <h3 className="mb-4 text-xl font-bold text-[#18244f]">Mark Attendance</h3>
            
            {students.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-[#5a668f]">No students to mark attendance. Please add students first.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-[#e8ecff]">
                      <th className="pb-3 text-left text-sm font-semibold text-[#1b2448]">Roll No.</th>
                      <th className="pb-3 text-left text-sm font-semibold text-[#1b2448]">Name</th>
                      <th className="pb-3 text-center text-sm font-semibold text-[#1b2448]">Status</th>
                      <th className="pb-3 text-center text-sm font-semibold text-[#1b2448]">Present</th>
                      <th className="pb-3 text-center text-sm font-semibold text-[#1b2448]">Absent</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((student) => {
                      const todayStatus = getTodayAttendance(student);
                      return (
                        <tr key={student.id} className="border-b border-[#e8ecff] last:border-0">
                          <td className="py-3 text-sm text-[#1b2448]">{student.rollNumber}</td>
                          <td className="py-3 text-sm font-medium text-[#1b2448]">{student.name}</td>
                          <td className="py-3 text-center">
                            <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${
                              todayStatus === 'present' ? 'bg-green-100 text-green-700' :
                              todayStatus === 'absent' ? 'bg-red-100 text-red-700' :
                              'bg-gray-100 text-gray-700'
                            }`}>
                              {todayStatus ? todayStatus.charAt(0).toUpperCase() + todayStatus.slice(1) : 'Not Marked'}
                            </span>
                          </td>
                          <td className="py-3 text-center">
                            <button
                              onClick={() => toggleAttendance(student.id, 'present')}
                              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                                todayStatus === 'present'
                                  ? 'bg-green-500 text-white'
                                  : 'bg-green-100 text-green-600 hover:bg-green-200'
                              }`}
                            >
                              Present
                            </button>
                          </td>
                          <td className="py-3 text-center">
                            <button
                              onClick={() => toggleAttendance(student.id, 'absent')}
                              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                                todayStatus === 'absent'
                                  ? 'bg-red-500 text-white'
                                  : 'bg-red-100 text-red-600 hover:bg-red-200'
                              }`}
                            >
                              Absent
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Student List */}
          <section id="student-list-section" className="rounded-3xl border border-[#dde5ff] bg-white p-5 sm:p-6">
            <h3 className="mb-4 text-xl font-bold text-[#18244f]">Student List</h3>
            
            {students.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-[#5a668f]">No students added yet.</p>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="mt-4 text-[#4d64f4] hover:underline"
                >
                  Add your first student
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-[#e8ecff]">
                      <th className="pb-3 text-left text-sm font-semibold text-[#1b2448]">Roll No.</th>
                      <th className="pb-3 text-left text-sm font-semibold text-[#1b2448]">Name</th>
                      <th className="pb-3 text-left text-sm font-semibold text-[#1b2448]">Email</th>
                      <th className="pb-3 text-left text-sm font-semibold text-[#1b2448]">Phone</th>
                      <th className="pb-3 text-center text-sm font-semibold text-[#1b2448]">Edit</th>
                      <th className="pb-3 text-center text-sm font-semibold text-[#1b2448]">Delete</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((student) => (
                      <tr key={student.id} className="border-b border-[#e8ecff] last:border-0">
                        <td className="py-3 text-sm text-[#1b2448]">{student.rollNumber}</td>
                        <td className="py-3 text-sm font-medium text-[#1b2448]">{student.name}</td>
                        <td className="py-3 text-sm text-[#5a668f]">{student.email}</td>
                        <td className="py-3 text-sm text-[#5a668f]">{student.phone}</td>
                        <td className="py-3 text-center">
                          <button
                            onClick={() => {
                              setEditingStudent(student);
                              setShowEditModal(true);
                            }}
                            className="rounded-lg px-3 py-1.5 text-sm font-medium bg-blue-100 text-blue-600 hover:bg-blue-200 transition"
                          >
                            Edit
                          </button>
                        </td>
                        <td className="py-3 text-center">
                          <button
                            onClick={() => {
                              const updatedStudents = students.filter(s => s.id !== student.id);
                              setStudents(updatedStudents);
                              localStorage.setItem('students', JSON.stringify(updatedStudents));
                            }}
                            className="rounded-lg px-3 py-1.5 text-sm font-medium bg-red-100 text-red-600 hover:bg-red-200 transition"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </main>
      </div>

      {/* Add Student Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-3xl border border-[#dce3ff] bg-white p-6 shadow-[0_20px_45px_-30px_rgba(19,39,92,0.45)]">
            <h3 className="mb-4 text-xl font-bold text-[#1b2448]">Add New Student</h3>
            <form onSubmit={handleAddStudent}>
              <div className="space-y-4">
                <div>
                  <label htmlFor="studentName" className="mb-1.5 block text-sm font-medium text-[#1b2448]">
                    Student Name *
                  </label>
                  <input
                    type="text"
                    id="studentName"
                    value={newStudent.name}
                    onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                    placeholder="Enter student name"
                    className="w-full rounded-xl border border-[#dce3ff] bg-white px-4 py-2.5 text-[#1b2448] outline-none transition placeholder:text-[#9aa3d2] focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="rollNumber" className="mb-1.5 block text-sm font-medium text-[#1b2448]">
                    Roll Number *
                  </label>
                  <input
                    type="text"
                    id="rollNumber"
                    value={newStudent.rollNumber}
                    onChange={(e) => setNewStudent({ ...newStudent, rollNumber: e.target.value })}
                    placeholder="Enter roll number"
                    className="w-full rounded-xl border border-[#dce3ff] bg-white px-4 py-2.5 text-[#1b2448] outline-none transition placeholder:text-[#9aa3d2] focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="studentEmail" className="mb-1.5 block text-sm font-medium text-[#1b2448]">
                    Email *
                  </label>
                  <input
                    type="email"
                    id="studentEmail"
                    value={newStudent.email}
                    onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })}
                    placeholder="student@example.com"
                    className="w-full rounded-xl border border-[#dce3ff] bg-white px-4 py-2.5 text-[#1b2448] outline-none transition placeholder:text-[#9aa3d2] focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="studentPhone" className="mb-1.5 block text-sm font-medium text-[#1b2448]">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    id="studentPhone"
                    value={newStudent.phone}
                    onChange={(e) => setNewStudent({ ...newStudent, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full rounded-xl border border-[#dce3ff] bg-white px-4 py-2.5 text-[#1b2448] outline-none transition placeholder:text-[#9aa3d2] focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                  />
                </div>
              </div>
              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 rounded-xl border border-[#dce3ff] px-4 py-2.5 text-sm font-medium text-[#1b2448] transition hover:bg-[#f4f7ff]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-[#4d64f4] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_14px_28px_-16px_rgba(56,74,209,0.9)] transition hover:bg-[#445ae6]"
                >
                  Add Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Student Modal */}
      {showEditModal && editingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-3xl border border-[#dce3ff] bg-white p-6 shadow-[0_20px_45px_-30px_rgba(19,39,92,0.45)]">
            <h3 className="mb-4 text-xl font-bold text-[#1b2448]">Edit Student</h3>
            <form onSubmit={(e) => {
              e.preventDefault();
              const updatedStudents = students.map(s => 
                s.id === editingStudent.id ? { ...editingStudent } : s
              );
              setStudents(updatedStudents);
              localStorage.setItem('students', JSON.stringify(updatedStudents));
              setShowEditModal(false);
              setEditingStudent(null);
            }}>
              <div className="space-y-4">
                <div>
                  <label htmlFor="editStudentName" className="mb-1.5 block text-sm font-medium text-[#1b2448]">
                    Student Name *
                  </label>
                  <input
                    type="text"
                    id="editStudentName"
                    value={editingStudent.name}
                    onChange={(e) => setEditingStudent({ ...editingStudent, name: e.target.value })}
                    placeholder="Enter student name"
                    className="w-full rounded-xl border border-[#dce3ff] bg-white px-4 py-2.5 text-[#1b2448] outline-none transition placeholder:text-[#9aa3d2] focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="editRollNumber" className="mb-1.5 block text-sm font-medium text-[#1b2448]">
                    Roll Number *
                  </label>
                  <input
                    type="text"
                    id="editRollNumber"
                    value={editingStudent.rollNumber}
                    onChange={(e) => setEditingStudent({ ...editingStudent, rollNumber: e.target.value })}
                    placeholder="Enter roll number"
                    className="w-full rounded-xl border border-[#dce3ff] bg-white px-4 py-2.5 text-[#1b2448] outline-none transition placeholder:text-[#9aa3d2] focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="editStudentEmail" className="mb-1.5 block text-sm font-medium text-[#1b2448]">
                    Email *
                  </label>
                  <input
                    type="email"
                    id="editStudentEmail"
                    value={editingStudent.email}
                    onChange={(e) => setEditingStudent({ ...editingStudent, email: e.target.value })}
                    placeholder="student@example.com"
                    className="w-full rounded-xl border border-[#dce3ff] bg-white px-4 py-2.5 text-[#1b2448] outline-none transition placeholder:text-[#9aa3d2] focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="editStudentPhone" className="mb-1.5 block text-sm font-medium text-[#1b2448]">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    id="editStudentPhone"
                    value={editingStudent.phone}
                    onChange={(e) => setEditingStudent({ ...editingStudent, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full rounded-xl border border-[#dce3ff] bg-white px-4 py-2.5 text-[#1b2448] outline-none transition placeholder:text-[#9aa3d2] focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                  />
                </div>
              </div>
              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setEditingStudent(null);
                  }}
                  className="flex-1 rounded-xl border border-[#dce3ff] px-4 py-2.5 text-sm font-medium text-[#1b2448] transition hover:bg-[#f4f7ff]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-[#4d64f4] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_14px_28px_-16px_rgba(56,74,209,0.9)] transition hover:bg-[#445ae6]"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherHome;

