import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const TeacherDashboard = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const teacherData = localStorage.getItem("teacherData");
    if (teacherData) {
      navigate("/teacher-home");
    } else {
      // Fetch teacher profile or redirect to setup
      navigate("/teacher-home"); // Will handle missing data
    }
  }, [navigate]);

  return (
    <div className="grid min-h-screen place-items-center bg-[#f4f7ff] p-6">
      <div className="rounded-2xl border border-[#dce3ff] bg-white px-8 py-6 text-center text-[#1b2448]">
        Loading Teacher Dashboard...
      </div>
    </div>
  );
};

export default TeacherDashboard;

