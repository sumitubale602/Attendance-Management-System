import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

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

const Students = () => {
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [searchName, setSearchName] = useState("");
  const [filterClass, setFilterClass] = useState("");
  const [activeTab, setActiveTab] = useState("details");

  useEffect(() => {
    // Get students from localStorage
    const storedStudents = localStorage.getItem('students');
    if (storedStudents) {
      try {
        const studentsData = JSON.parse(storedStudents);
        setStudents(studentsData);
        if (studentsData.length > 0) {
          setSelectedStudent(studentsData[0]);
        }
      } catch (e) {
        console.error("Error parsing students data:", e);
      }
    }
  }, []);

  // Filter students by name and class
  const filteredStudents = students.filter(student => {
    const matchesName = student.name?.toLowerCase().includes(searchName.toLowerCase()) ||
                        student.rollNumber?.toLowerCase().includes(searchName.toLowerCase());
    const matchesClass = filterClass ? student.className === filterClass : true;
    return matchesName && matchesClass;
  });

  // Get attendance summary for a student
  const getAttendanceSummary = (student) => {
    if (!student.attendance || student.attendance.length === 0) {
      return { total: 0, present: 0, absent: 0, percentage: 0 };
    }
    const present = student.attendance.filter(a => a.status === 'Present' || a.status === 'present').length;
    const absent = student.attendance.filter(a => a.status === 'Absent' || a.status === 'absent').length;
    const total = student.attendance.length;
    const percentage = total > 0 ? Math.round((present / total) * 100) : 0;
    return { total, present, absent, percentage };
  };

  // Get performance summary for a student
  const getPerformanceSummary = (student) => {
    if (!student.marks || student.marks.length === 0) {
      return { totalMarks: 0, average: 0, grade: "N/A" };
    }
    const totalMarks = student.marks.reduce((sum, m) => sum + (m.marks || 0), 0);
    const totalMax = student.marks.reduce((sum, m) => sum + (m.total || 100), 0);
    const average = totalMax > 0 ? Math.round((totalMarks / totalMax) * 100) : 0;
    
    let grade = "F";
    if (average >= 90) grade = "A+";
    else if (average >= 80) grade = "A";
    else if (average >= 70) grade = "B+";
    else if (average >= 60) grade = "B";
    else if (average >= 50) grade = "C";
    else if (average >= 40) grade = "D";
    
    return { totalMarks, average, grade };
  };

  // Get unique classes for filter
  const uniqueClasses = [...new Set(students.map(s => s.className).filter(Boolean))];

  const attendance = selectedStudent ? getAttendanceSummary(selectedStudent) : { total: 0, present: 0, absent: 0, percentage: 0 };
  const performance = selectedStudent ? getPerformanceSummary(selectedStudent) : { totalMarks: 0, average: 0, grade: "N/A" };

  // Sort attendance by date descending
  const sortedAttendance = selectedStudent?.attendance 
    ? [...selectedStudent.attendance].sort((a, b) => b.date.localeCompare(a.date))
    : [];

  // Sort activities by date descending
  const sortedActivities = selectedStudent?.activities
    ? [...selectedStudent.activities].sort((a, b) => b.date.localeCompare(a.date))
    : [];

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_15%_20%,rgba(100,116,255,0.25),transparent_38%),radial-gradient(circle_at_85%_5%,rgba(56,189,248,0.22),transparent_32%),linear-gradient(160deg,#f5f7ff_0%,#eef3ff_45%,#f8fbff_100%)] px-4 py-5 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-[1250px] overflow-hidden rounded-[34px] border border-white/60 bg-white/70 shadow-[0_35px_80px_-42px_rgba(25,42,105,0.45)] backdrop-blur-md">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e3e9ff] px-5 py-4 sm:px-8 sm:py-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#6b7cb5]">
              Student Management
            </p>
            <h1 className="text-xl font-bold text-[#101a42] sm:text-2xl">
              Students Details & Records
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/admin"
              className="rounded-xl border border-[#d7defb] bg-white px-4 py-2 text-sm font-medium text-[#2f3d78] transition hover:border-[#bcc8f8] hover:bg-[#f9fbff]"
            >
              Back to Dashboard
            </Link>
          </div>
        </header>

        <main className="px-5 py-6 sm:px-8 sm:py-8">
          {/* Filters Section */}
          <section className="mb-6 rounded-3xl border border-[#dde5ff] bg-white p-5 sm:p-6">
            <h3 className="mb-4 text-xl font-bold text-[#18244f]">Search & Filter</h3>
            <div className="grid gap-4 md:grid-cols-3">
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
                <label htmlFor="filterClass" className="mb-1.5 block text-sm font-medium text-[#1b2448]">
                  Filter by Class
                </label>
                <select
                  id="filterClass"
                  value={filterClass}
                  onChange={(e) => setFilterClass(e.target.value)}
                  className="w-full rounded-xl border border-[#dce3ff] bg-white px-4 py-2.5 text-[#1b2448] outline-none transition focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20"
                >
                  <option value="">All Classes</option>
                  {uniqueClasses.map(cls => (
                    <option key={cls} value={cls}>{formatClassName(cls)}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-end">
                <button
                  onClick={() => {
                    setSearchName("");
                    setFilterClass("");
                  }}
                  className="w-full rounded-xl border border-[#dce3ff] px-4 py-2.5 text-sm font-medium text-[#1b2448] transition hover:bg-[#f4f7ff]"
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
                <p className="text-[#5a668f]">No students found. Please add students first.</p>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {filteredStudents.map((student) => {
                  const attSummary = getAttendanceSummary(student);
                  return (
                    <button
                      key={student.id}
                      onClick={() => setSelectedStudent(student)}
                      className={`rounded-xl border p-4 text-left transition ${
                        selectedStudent?.id === student.id
                          ? 'border-[#4d64f4] bg-[#4d64f4]/5'
                          : 'border-[#dde5ff] hover:border-[#b8c3ff] hover:bg-[#f9fbff]'
                      }`}
                    >
                      <p className="font-semibold text-[#1b2448]">{student.name || 'Unknown'}</p>
                      <p className="text-sm text-[#5a668f]">Roll: {student.rollNumber || 'N/A'}</p>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-xs text-[#5a668f]">{formatClassName(student.className)}</span>
                        <span className={`text-xs font-medium ${attSummary.percentage >= 75 ? 'text-green-600' : 'text-red-600'}`}>
                          {attSummary.percentage}%
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {selectedStudent && (
            <>
              {/* Tabs Navigation */}
              <section className="mb-6 rounded-3xl border border-[#dde5ff] bg-white p-2">
                <div className="flex flex-wrap gap-2">
                  {['details', 'attendance', 'marks', 'activity'].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                        activeTab === tab
                          ? 'bg-[#4d64f4] text-white'
                          : 'text-[#5a668f] hover:bg-[#f4f7ff] hover:text-[#1b2448]'
                      }`}
                    >
                      {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </button>
                  ))}
                </div>
              </section>

              {/* Tab Content */}
              {activeTab === 'details' && (
                <section className="rounded-3xl border border-[#dde5ff] bg-white p-5 sm:p-6">
                  <h3 className="mb-4 text-xl font-bold text-[#18244f]">Student Information</h3>
                  <div className="grid gap-6 md:grid-cols-2">
                    {/* Basic Details */}
                    <div className="space-y-3">
                      <div className="flex justify-between border-b border-[#e8ecff] pb-2">
                        <span className="text-[#5a668f]">Name:</span>
                        <span className="font-medium text-[#1b2448]">{selectedStudent.name || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between border-b border-[#e8ecff] pb-2">
                        <span className="text-[#5a668f]">Roll Number:</span>
                        <span className="font-medium text-[#1b2448]">{selectedStudent.rollNumber || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between border-b border-[#e8ecff] pb-2">
                        <span className="text-[#5a668f]">Email:</span>
                        <span className="font-medium text-[#1b2448]">{selectedStudent.email || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between border-b border-[#e8ecff] pb-2">
                        <span className="text-[#5a668f]">Phone:</span>
                        <span className="font-medium text-[#1b2448]">{selectedStudent.phone || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between border-b border-[#e8ecff] pb-2">
                        <span className="text-[#5a668f]">Class:</span>
                        <span className="font-medium text-[#1b2448]">{formatClassName(selectedStudent.className)}</span>
                      </div>
                    </div>
                    {/* Additional Details */}
                    <div className="space-y-3">
                      <div className="flex justify-between border-b border-[#e8ecff] pb-2">
                        <span className="text-[#5a668f]">Address:</span>
                        <span className="font-medium text-[#1b2448]">{selectedStudent.address || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between border-b border-[#e8ecff] pb-2">
                        <span className="text-[#5a668f]">Parent Name:</span>
                        <span className="font-medium text-[#1b2448]">{selectedStudent.parentName || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between border-b border-[#e8ecff] pb-2">
                        <span className="text-[#5a668f]">Parent Phone:</span>
                        <span className="font-medium text-[#1b2448]">{selectedStudent.parentPhone || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between border-b border-[#e8ecff] pb-2">
                        <span className="text-[#5a668f]">Date of Birth:</span>
                        <span className="font-medium text-[#1b2448]">{selectedStudent.dob || 'N/A'}</span>
                      </div>
                    </div>
                  </div>
                </section>
              )}

              {activeTab === 'attendance' && (
                <section className="rounded-3xl border border-[#dde5ff] bg-white p-5 sm:p-6">
                  <h3 className="mb-4 text-xl font-bold text-[#18244f]">Attendance History</h3>
                  
                  {/* Attendance Summary */}
                  <div className="mb-6 grid grid-cols-4 gap-4">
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
                    <div className="rounded-xl bg-[#f4f7ff] p-4 text-center">
                      <p className="text-2xl font-bold text-[#4d64f4]">{attendance.percentage}%</p>
                      <p className="text-sm text-[#5a668f]">Percentage</p>
                    </div>
                  </div>

                  {/* Attendance Progress Bar */}
                  <div className="mb-6">
                    <div className="mb-2 flex justify-between">
                      <span className="text-sm font-medium text-[#1b2448]">Attendance Progress</span>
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

                  {/* Attendance Records Table */}
                  {sortedAttendance.length === 0 ? (
                    <div className="py-8 text-center">
                      <p className="text-[#5a668f]">No attendance records found.</p>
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
                          {sortedAttendance.map((record, index) => {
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
                                    record.status === 'Present' || record.status === 'present' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                  }`}>
                                    {record.status}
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
              )}

              {activeTab === 'marks' && (
                <section className="rounded-3xl border border-[#dde5ff] bg-white p-5 sm:p-6">
                  <h3 className="mb-4 text-xl font-bold text-[#18244f]">Student Performance / Marks</h3>
                  
                  {/* Performance Summary */}
                  <div className="mb-6 grid grid-cols-3 gap-4">
                    <div className="rounded-xl bg-[#f4f7ff] p-4 text-center">
                      <p className="text-2xl font-bold text-[#1b2448]">{performance.totalMarks}</p>
                      <p className="text-sm text-[#5a668f]">Total Marks</p>
                    </div>
                    <div className="rounded-xl bg-[#f4f7ff] p-4 text-center">
                      <p className="text-2xl font-bold text-[#4d64f4]">{performance.average}%</p>
                      <p className="text-sm text-[#5a668f]">Average</p>
                    </div>
                    <div className="rounded-xl bg-[#4d64f4]/10 p-4 text-center">
                      <p className="text-2xl font-bold text-[#4d64f4]">{performance.grade}</p>
                      <p className="text-sm text-[#4d64f4]">Grade</p>
                    </div>
                  </div>

                  {/* Marks Table */}
                  {selectedStudent.marks && selectedStudent.marks.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-[#e8ecff]">
                            <th className="pb-3 text-left text-sm font-semibold text-[#1b2448]">Subject</th>
                            <th className="pb-3 text-center text-sm font-semibold text-[#1b2448]">Marks Obtained</th>
                            <th className="pb-3 text-center text-sm font-semibold text-[#1b2448]">Total Marks</th>
                            <th className="pb-3 text-center text-sm font-semibold text-[#1b2448]">Percentage</th>
                            <th className="pb-3 text-left text-sm font-semibold text-[#1b2448]">Exam Type</th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedStudent.marks.map((mark, index) => {
                            const percentage = Math.round((mark.marks / (mark.total || 100)) * 100);
                            return (
                              <tr key={index} className="border-b border-[#e8ecff] last:border-0">
                                <td className="py-3 text-sm text-[#1b2448]">{mark.subject || 'N/A'}</td>
                                <td className="py-3 text-center text-sm font-medium text-[#1b2448]">{mark.marks || 0}</td>
                                <td className="py-3 text-center text-sm text-[#5a668f]">{mark.total || 100}</td>
                                <td className="py-3 text-center">
                                  <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${
                                    percentage >= 60 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                                  }`}>
                                    {percentage}%
                                  </span>
                                </td>
                                <td className="py-3 text-sm text-[#5a668f]">{mark.examType || 'N/A'}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="py-8 text-center">
                      <p className="text-[#5a668f]">No marks records found.</p>
                    </div>
                  )}
                </section>
              )}

              {activeTab === 'activity' && (
                <section className="rounded-3xl border border-[#dde5ff] bg-white p-5 sm:p-6">
                  <h3 className="mb-4 text-xl font-bold text-[#18244f]">Student Activity</h3>
                  
                  {sortedActivities.length > 0 ? (
                    <div className="space-y-4">
                      {sortedActivities.map((activity, index) => (
                        <div key={index} className="flex items-start gap-4 rounded-xl border border-[#e8ecff] p-4">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#4d64f4]/10">
                            {activity.type === 'academic' && <span className="text-lg">📚</span>}
                            {activity.type === 'event' && <span className="text-lg">🎉</span>}
                            {activity.type === 'achievement' && <span className="text-lg">🏆</span>}
                            {activity.type === 'leadership' && <span className="text-lg">👔</span>}
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-[#1b2448]">{activity.activity || 'No description'}</p>
                            <div className="mt-1 flex items-center gap-2 text-sm text-[#5a668f]">
                              <span>{activity.date ? new Date(activity.date).toLocaleDateString('en-GB') : 'N/A'}</span>
                              <span className="rounded-full bg-[#f4f7ff] px-2 py-0.5 text-xs capitalize">
                                {activity.type || 'general'}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-8 text-center">
                      <p className="text-[#5a668f]">No activity records found.</p>
                    </div>
                  )}
                </section>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default Students;

