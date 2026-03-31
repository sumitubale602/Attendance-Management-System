import React, { useState, useEffect, useCallback } from 'react';

const MarkAttendance = () => {
  const [students, setStudents] = useState([]);
  const [todayAttendance, setTodayAttendance] = useState([]);
  const [attendanceMarks, setAttendanceMarks] = useState({});
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [isLoading, setIsLoading] = useState(false);
  const [totalDays, setTotalDays] = useState(30);
  const [workingDays, setWorkingDays] = useState(0);
  const [attendancePercentage, setAttendancePercentage] = useState(0);
  const today = new Date().toISOString().split('T')[0];
  const token = localStorage.getItem('token');
  const API_BASE = 'http://localhost:5000/api';

  useEffect(() => {
    fetchStudents();
    fetchTodayAttendance();
    calculateSummary();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await fetch(`${API_BASE}/users/students`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setStudents(data);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const fetchTodayAttendance = async () => {
    try {
      const response = await fetch(`${API_BASE}/attendance/all`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      const todayData = data.filter(att => {
        const attDate = new Date(att.date || att.createdAt).toISOString().split('T')[0];
        return attDate === today;
      });
      setTodayAttendance(todayData);
    } catch (error) {
      console.error('Error fetching attendance:', error);
    }
  };

  const getStudentStatus = (studentId) => attendanceMarks[studentId]?.status || 'P';

  const updateStudentStatus = (studentId, status) => {
    setAttendanceMarks(prev => ({
      ...prev,
      [studentId]: { ...prev[studentId], status }
    }));
    calculateSummary();
  };

  const getStudentInTime = (studentId) => attendanceMarks[studentId]?.inTime || '';

  const getStudentOutTime = (studentId) => attendanceMarks[studentId]?.outTime || '';

  const updateStudentTime = (studentId, type, time) => {
    setAttendanceMarks(prev => ({
      ...prev,
      [studentId]: { 
        ...prev[studentId], 
        [type === 'in' ? 'inTime' : 'outTime']: time 
      }
    }));
  };

  const handleMarkStudent = async (studentId) => {
    const mark = attendanceMarks[studentId];
    if (!mark.status) return;

    // Map status to backend
    const backendStatus = ['A'].includes(mark.status) ? 'Absent' : 'Present';

    try {
      setIsLoading(true);
      await fetch(`${API_BASE}/attendance/mark`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          userId: studentId,
          status: backendStatus
        })
      });
      fetchTodayAttendance();
    } catch (error) {
      console.error('Error marking attendance:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBulkMark = async () => {
    if (!Array.isArray(students) || students.length === 0) {
      alert('No students available');
      return;
    }
    setIsLoading(true);
    for (const student of students) {
      await handleMarkStudent(student._id);
    }
    setIsLoading(false);
  };

  const calculateSummary = () => {
    const presentStatuses = ['P', 'L', 'H', 'Sick', 'Casual'];
    const working = Object.values(attendanceMarks).filter(mark => 
      mark.status && presentStatuses.includes(mark.status)
    ).length;
    const percentage = students.length > 0 ? Math.round((working / students.length) * 100) : 0;
    setWorkingDays(working);
    setAttendancePercentage(percentage);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f4f7ff] to-[#eef3ff] p-8">
      <div className="max-w-7xl mx-auto">

          <div className="text-3xl font-bold text-[#101a42] mb-2">Mark Attendance</div>
          <div className="text-[#5a668f] mb-8">Quickly mark daily attendance for all students</div>
          
          {/* Date Picker */}
          <div className="mb-8">
            <label className="block text-sm font-medium text-[#1b2448] mb-2">
              Select Date
            </label>
            <input 
              type="date" 
              value={selectedDate} 
              onChange={(e) => setSelectedDate(e.target.value)}
              className="rounded-xl border border-[#dce3ff] px-4 py-3 focus:border-[#4d64f4] focus:ring-2 focus:ring-[#4d64f4]/20 w-64"
            />
          </div>

          {/* Summary Card */}
          <div className="grid md:grid-cols-5 gap-4 mb-8">
            <div className="bg-white rounded-xl p-6 border border-[#dce3ff] text-center">
              <div className="text-2xl font-bold text-[#4d64f4]">{totalDays}</div>
              <div className="text-sm text-[#5a668f]">Total Days</div>
            </div>
            <div className="bg-white rounded-xl p-6 border border-[#dce3ff] text-center">
              <div className="text-2xl font-bold text-green-600">{workingDays}</div>
              <div className="text-sm text-[#5a668f]">Working Days</div>
            </div>
            <div className="bg-white rounded-xl p-6 border border-[#dce3ff] text-center">
              <div className="text-2xl font-bold text-[#4d64f4]">{attendancePercentage}%</div>
              <div className="text-sm text-[#5a668f]">Attendance %</div>
            </div>
            <div className="md:col-span-2 bg-white rounded-xl p-6 border border-[#dce3ff]">
              <button 
                onClick={handleBulkMark}
                disabled={isLoading}
                className="w-full bg-[#4d64f4] text-white py-3 rounded-xl font-semibold hover:bg-[#445ae6] disabled:opacity-50"
              >
                {isLoading ? 'Marking...' : 'Mark All Attendance'}
              </button>
            </div>
          </div>

          {/* Students Attendance Form */}
          <div className="bg-white rounded-3xl border border-[#dde5ff] overflow-hidden shadow-lg">
            <div className="p-6 border-b border-[#e8ecff]">
              <h3 className="text-xl font-bold text-[#101a42]">Students List ({Array.isArray(students) ? students.length : 0})</h3>
            </div>
            <div className="overflow-x-auto">
              {!Array.isArray(students) || students.length === 0 ? (
                <div className="p-8 text-center text-[#5a668f]">
                  No students available or insufficient permissions
                </div>
              ) : (
                <table className="w-full">
                  <thead className="bg-[#f8fbff]">
                    <tr>
                      <th className="p-4 text-left text-sm font-semibold text-[#1b2448]">Student</th>
                      <th className="p-4 text-left text-sm font-semibold text-[#1b2448]">Status</th>
                      <th className="p-4 text-left text-sm font-semibold text-[#1b2448]">In Time</th>
                      <th className="p-4 text-left text-sm font-semibold text-[#1b2448]">Out Time</th>
                      <th className="p-4 text-center text-sm font-semibold text-[#1b2448]">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((student) => (
                      <tr key={student._id} className="border-t border-[#e8ecff] hover:bg-[#f9fbff]">
                        <td className="p-4">

                        <div>
                          <div className="font-medium text-[#1b2448]">{student.name}</div>
                          <div className="text-sm text-[#5a668f]">{student.email}</div>
                        </div>
                      </td>
                      <td className="p-4">
                        <select 
                          value={getStudentStatus(student._id)}
                          onChange={(e) => updateStudentStatus(student._id, e.target.value)}
                          className="rounded-xl border border-[#dce3ff] px-3 py-2 focus:border-[#4d64f4] w-32"
                        >
                          <option value="P">Present (P)</option>
                          <option value="A">Absent (A)</option>
                          <option value="L">Late</option>
                          <option value="H">Half Day</option>
                          <option value="Sick">Leave - Sick</option>
                          <option value="Casual">Leave - Casual</option>
                        </select>
                      </td>
                      <td className="p-4">
                        <input 
                          type="time"
                          value={getStudentInTime(student._id)}
                          onChange={(e) => updateStudentTime(student._id, 'in', e.target.value)}
                          className="rounded-xl border border-[#dce3ff] px-3 py-2 focus:border-[#4d64f4] w-28"
                        />
                      </td>
                      <td className="p-4">
                        <input 
                          type="time"
                          value={getStudentOutTime(student._id)}
                          onChange={(e) => updateStudentTime(student._id, 'out', e.target.value)}
                          className="rounded-xl border border-[#dce3ff] px-3 py-2 focus:border-[#4d64f4] w-28"
                        />
                      </td>
                      <td className="p-4 text-center">
                        <button 
                          onClick={() => handleMarkStudent(student._id)}
                          disabled={isLoading}
                          className="bg-green-500 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-green-600 disabled:opacity-50"
                        >
                          Save
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              )}
            </div>
          </div>

          {/* Current Data */}
          <div className="mt-8">
            <>
              <h3 className="text-xl font-bold text-[#101a42] mb-4">Today's Attendance ({today})</h3>
              {todayAttendance.length === 0 ? (
                <div className="bg-white rounded-xl p-8 border border-[#dce3ff] text-center text-[#5a668f]">
                  No attendance marked for today
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-[#dce3ff] overflow-hidden">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-[#f8fbff]">
                        <th className="p-4 text-left text-sm font-semibold">Student</th>
                        <th className="p-4 text-left text-sm font-semibold">Status</th>
                        <th className="p-4 text-left text-sm font-semibold">Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {todayAttendance.map((att) => (
                        <tr key={att._id} className="border-t border-[#e8ecff]">
                          <td className="p-4 font-medium">{att.user?.name}</td>
                          <td className="p-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              att.status === 'Present' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                            }`}>
                              {att.status}
                            </span>
                          </td>
                          <td className="p-4 text-sm text-[#5a668f]">{new Date(att.createdAt).toLocaleTimeString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          </div>
        </div>
      </div>
    
  );
};

export default MarkAttendance;




