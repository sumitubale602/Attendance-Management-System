import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

// Helper function to format class values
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

// Helper function to format subject values
const formatSubject = (subjectValue) => {
  if (!subjectValue) return "Not Assigned";
  
  const subjectMap = {
    "computer-science": "Computer Science",
    "information-technology": "Information Technology",
    "programming": "Programming",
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
  };
  
  return subjectMap[subjectValue] || subjectValue;
};

const AttendanceReport = () => {
  const navigate = useNavigate();
  const [teacherData, setTeacherData] = useState(null);
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [searchName, setSearchName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [showStudentModal, setShowStudentModal] = useState(false);

  useEffect(() => {
    // Get teacher data from localStorage
    const storedTeacher = localStorage.getItem('teacherData');
    if (storedTeacher) {
      setTeacherData(JSON.parse(storedTeacher));
    }

    // Get students from localStorage
    const storedStudents = localStorage.getItem('students');
    if (storedStudents) {
      const studentsData = JSON.parse(storedStudents);
      setStudents(studentsData);
      if (studentsData.length > 0) {
        setSelectedStudent(studentsData[0]);
      }
    }
  }, []);

  // Filter students by name
  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(searchName.toLowerCase()) ||
    student.rollNumber.toLowerCase().includes(searchName.toLowerCase())
  );

  // Get attendance for selected student
  const getStudentAttendance = (student) => {
    if (!student.attendance || student.attendance.length === 0) {
      return { total: 0, present: 0, absent: 0, percentage: 0, records: [] };
    }

    let filteredRecords = student.attendance;
    
    // Filter by date range
    if (startDate) {
      filteredRecords = filteredRecords.filter(a => a.date >= startDate);
    }
    if (endDate) {
      filteredRecords = filteredRecords.filter(a => a.date <= endDate);
    }

    const present = filteredRecords.filter(a => a.status === 'present').length;
    const absent = filteredRecords.filter(a => a.status === 'absent').length;
    const total = filteredRecords.length;
    const percentage = total > 0 ? Math.round((present / total) * 100) : 0;

    // Sort by date descending
    const sortedRecords = [...filteredRecords].sort((a, b) => b.date.localeCompare(a.date));

    return { total, present, absent, percentage, records: sortedRecords };
  };

  // Export to PDF (simulated)
  const exportToPDF = () => {
    if (!selectedStudent) return;
    
    const attendance = getStudentAttendance(selectedStudent);
    const content = `
Attendance Report
==================
Student: ${selectedStudent.name}
Roll Number: ${selectedStudent.rollNumber}
Class: ${teacherData ? formatClassName(teacherData.teachingClass) : 'N/A'}

Summary:
- Total Classes: ${attendance.total}
- Present: ${attendance.present}
- Absent: ${attendance.absent}
- Attendance Percentage: ${attendance.percentage}%

Date-wise Records:
${attendance.records.map(r => `${r.date}: ${r.status}`).join('\n')}
    `;
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance_report_${selectedStudent.rollNumber}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Export to Excel (simulated)
  const exportToExcel = () => {
    if (!selectedStudent) return;
    
    const attendance = getStudentAttendance(selectedStudent);
    const csvContent = [
      ['Date', 'Status'],
      ...attendance.records.map(r => [r.date, r.status])
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance_report_${selectedStudent.rollNumber}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const attendance = selectedStudent ? getStudentAttendance(selectedStudent) : { total: 0, present: 0, absent: 0, percentage: 0, records: [] };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_15%_20%,rgba(100,116,255,0.25),transparent_38%),radial-gradient(circle_at_85%_5%,rgba(56,189,248,0.22),transparent_32%),linear-gradient(160deg,#f5f7ff_0%,#eef3ff_45%,#f8fbff_100%)] px-4 py-5 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-[1250px] overflow-hidden rounded-[34px] border border-white/60 bg-white/70 shadow-[0_35px_80px_-42px_rgba(25,42,105,0.45)] backdrop-blur-md">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e3e9ff] px-5 py-4 sm:px-8 sm:py-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#6b7cb5]">
              Attendance Report
            </p>
            <h1 className="text-xl font-bold text-[#101a42] sm:text-2xl">
              Student Attendance Report
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/teacher-home"
              className="rounded-xl border border-[#d7defb] bg-white px-4 py-2 text-sm font-medium text-[#2f3d78] transition hover:border-[#bcc8f8] hover:bg-[#f9fbff]"
            >
              Back to Dashboard
            </Link>
          </div>
        </header>

        <main className="px-5 py-6 sm:px-8 sm:py-8">
          {/* Teacher Info Card */}
          {teacherData && (
            <section className="mb-6 rounded-3xl bg-gradient-to-br from-[#22306d] via-[#3449a7] to-[#556df4] p-6 text-white sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-[#c9d2ff]">
                    Teacher Information
                  </p>
                  <h2 className="mt-3 text-2xl font-bold">
                    {teacherData.firstName} {teacherData.lastName}
                  </h2>
                  <div className="mt-4 space-y-2 text-sm text-[#dde4ff]">
                    <p>📧 {teacherData.email}</p>
                    <p>📱 {teacherData.phone}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="rounded-xl bg-white/10 px-4 py-2">
                    <p className="text-xs text-[#c9d2ff]">Subject</p>
                    <p className="font-semibold">{formatSubject(teacherData.subject)}</p>
                  </div>
                  <div className="mt-2 rounded-xl bg-white/10 px-4 py-2">
                    <p className="text-xs text-[#c9d2ff]">Class</p>
                    <p className="font-semibold">{formatClassName(teacherData.teachingClass)}</p>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Filters Section */}
          <section className="mb-6 rounded-3xl border border-[#dde5ff] bg-white p-5 sm:p-6">
            <h3 className="mb-4 text-xl font-bold text-[#18244f]">Filters & Search</h3>
            <div className="grid gap-4 md:grid-cols-4">
              <div>
                <label htmlFor="searchName" className="mb-1.5 block text-sm font-medium text-[#1b2448]">
                  Search by Name/Roll No
                </label>
                <input
                  type="text"
                  id="searchName"
                  value={searchName}
                  onChange={(e) => setSearchName(e.target.value)}
                  placeholder="Enter name or roll number"
                  className="w-full rounded-xl border border-[#dce3ff] bg-white px-4 py-2.5 text-[#1b2448] outline-none transition placeholder:text-[#9aa3d2] focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                />
              </div>
              <div>
                <label htmlFor="startDate" className="mb-1.5 block text-sm font-medium text-[#1b2448]">
                  Start Date
                </label>
                <input
                  type="date"
                  id="startDate"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-xl border border-[#dce3ff] bg-white px-4 py-2.5 text-[#1b2448] outline-none transition focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                />
              </div>
              <div>
                <label htmlFor="endDate" className="mb-1.5 block text-sm font-medium text-[#1b2448]">
                  End Date
                </label>
                <input
                  type="date"
                  id="endDate"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded-xl border border-[#dce3ff] bg-white px-4 py-2.5 text-[#1b2448] outline-none transition focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                />
              </div>
              <div className="flex items-end gap-2">
                <button
                  onClick={() => {
                    setSearchName("");
                    setStartDate("");
                    setEndDate("");
                  }}
                  className="flex-1 rounded-xl border border-[#dce3ff] px-4 py-2.5 text-sm font-medium text-[#1b2448] transition hover:bg-[#f4f7ff]"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          </section>

          {/* Student Selection */}
          <section className="mb-6 rounded-3xl border border-[#dde5ff] bg-white p-5 sm:p-6">
            <h3 className="mb-4 text-xl font-bold text-[#18244f]">Select Student</h3>
            
            {filteredStudents.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-[#5a668f]">No students found.</p>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {filteredStudents.map((student) => (
                  <button
                    key={student.id}
                    onClick={() => setSelectedStudent(student)}
                    className={`rounded-xl border p-4 text-left transition ${
                      selectedStudent?.id === student.id
                        ? 'border-[#4d64f4] bg-[#4d64f4]/5'
                        : 'border-[#dde5ff] hover:border-[#b8c3ff] hover:bg-[#f9fbff]'
                    }`}
                  >
                    <p className="font-semibold text-[#1b2448]">{student.name}</p>
                    <p className="text-sm text-[#5a668f]">Roll: {student.rollNumber}</p>
                  </button>
                ))}
              </div>
            )}
          </section>

          {selectedStudent && (
            <>
              {/* Student Info & Summary */}
              <section className="mb-6 grid gap-4 md:grid-cols-2">
                {/* Student Information */}
                <div className="rounded-3xl border border-[#dde5ff] bg-white p-5 sm:p-6">
                  <h3 className="mb-4 text-xl font-bold text-[#18244f]">Student Information</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-[#5a668f]">Name:</span>
                      <span className="font-medium text-[#1b2448]">{selectedStudent.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5a668f]">Roll Number:</span>
                      <span className="font-medium text-[#1b2448]">{selectedStudent.rollNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5a668f]">Email:</span>
                      <span className="font-medium text-[#1b2448]">{selectedStudent.email}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5a668f]">Phone:</span>
                      <span className="font-medium text-[#1b2448]">{selectedStudent.phone || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#5a668f]">Class:</span>
                      <span className="font-medium text-[#1b2448]">{teacherData ? formatClassName(teacherData.teachingClass) : 'N/A'}</span>
                    </div>
                  </div>
                </div>

                {/* Attendance Summary */}
                <div className="rounded-3xl border border-[#dde5ff] bg-white p-5 sm:p-6">
                  <h3 className="mb-4 text-xl font-bold text-[#18244f]">Attendance Summary</h3>
                  <div className="space-y-4">
                    <div className="grid grid-cols-3 gap-4">
                      <div className="rounded-xl bg-[#f4f7ff] p-4 text-center">
                        <p className="text-2xl font-bold text-[#1b2448]">{attendance.total}</p>
                        <p className="text-sm text-[#5a668f]">Total Classes</p>
                      </div>
                      <div className="rounded-xl bg-green-50 p-4 text-center">
                        <p className="text-2xl font-bold text-green-600">{attendance.present}</p>
                        <p className="text-sm text-green-700">Present</p>
                      </div>
                      <div className="rounded-xl bg-red-50 p-4 text-center">
                        <p className="text-2xl font-bold text-red-600">{attendance.absent}</p>
                        <p className="text-sm text-red-700">Absent</p>
                      </div>
                    </div>
                    
                    {/* Attendance Percentage Bar */}
                    <div>
                      <div className="mb-2 flex justify-between">
                        <span className="text-sm font-medium text-[#1b2448]">Attendance Percentage</span>
                        <span className="text-sm font-bold text-[#1b2448]">{attendance.percentage}%</span>
                      </div>
                      <div className="h-4 rounded-full bg-[#e8ecff] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            attendance.percentage >= 75 ? 'bg-green-500' :
                            attendance.percentage >= 50 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${attendance.percentage}%` }}
                        />
                      </div>
                    </div>

                    {/* Visual Summary - Present vs Absent */}
                    <div className="flex items-center justify-center gap-8">
                      <div className="flex items-center gap-2">
                        <div className="h-4 w-4 rounded-full bg-green-500"></div>
                        <span className="text-sm text-[#5a668f]">Present ({attendance.present})</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="h-4 w-4 rounded-full bg-red-500"></div>
                        <span className="text-sm text-[#5a668f]">Absent ({attendance.absent})</span>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Export Options */}
              <section className="mb-6 rounded-3xl border border-[#dde5ff] bg-white p-5 sm:p-6">
                <h3 className="mb-4 text-xl font-bold text-[#18244f]">Export / Download</h3>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={exportToPDF}
                    className="rounded-xl bg-[#4d64f4] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_14px_28px_-16px_rgba(56,74,209,0.9)] transition hover:bg-[#445ae6]"
                  >
                    📄 Download PDF Report
                  </button>
                  <button
                    onClick={exportToExcel}
                    className="rounded-xl border border-[#d7defb] bg-white px-4 py-2.5 text-sm font-medium text-[#2f3d78] transition hover:border-[#bcc8f8] hover:bg-[#f9fbff]"
                  >
                    📊 Download Excel Report
                  </button>
                </div>
              </section>

              {/* Date-wise Attendance Record */}
              <section className="rounded-3xl border border-[#dde5ff] bg-white p-5 sm:p-6">
                <h3 className="mb-4 text-xl font-bold text-[#18244f]">Date-wise Attendance Record</h3>
                
                {attendance.records.length === 0 ? (
                  <div className="py-8 text-center">
                    <p className="text-[#5a668f]">No attendance records found for the selected period.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-[#e8ecff]">
                          <th className="pb-3 text-left text-sm font-semibold text-[#1b2448]">Date</th>
                          <th className="pb-3 text-left text-sm font-semibold text-[#1b2448]">Day</th>
                          <th className="pb-3 text-center text-sm font-semibold text-[#1b2448]">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {attendance.records.map((record, index) => {
                          const date = new Date(record.date);
                          const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
                          
                          return (
                            <tr key={index} className="border-b border-[#e8ecff] last:border-0">
                              <td className="py-3 text-sm text-[#1b2448]">
                                {new Date(record.date).toLocaleDateString('en-GB')}
                              </td>
                              <td className="py-3 text-sm text-[#5a668f]">{dayName}</td>
                              <td className="py-3 text-center">
                                <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${
                                  record.status === 'present' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                }`}>
                                  {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default AttendanceReport;
