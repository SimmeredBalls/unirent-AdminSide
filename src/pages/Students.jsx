// src/pages/Students.jsx
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import StudentModal from "../components/students/StudentModal";
import StudentTable from "../components/students/StudentTable";

export default function Students() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState(null);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("students")
      .select(
        `
        student_id, 
        name, 
        email, 
        phone_number, 
        major, 
        year_level, 
        is_verified, 
        status, 
        avatar_url, 
        created_at,
        admin_notes,
        last_handled_by,
        admin_users:last_handled_by ( username ) // Fetch admin username for accountability
      `
      )
      .order("created_at", { ascending: false });

    if (error) {
      console.error("fetchStudents error:", error);
      setStudents([]);
    } else {
      setStudents(data || []);
    }

    setLoading(false);
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Students</h1>
      </div>

      {loading ? (
        <p>Loading students...</p>
      ) : (
        <StudentTable students={students} setSelectedStudent={setSelectedStudent} />
      )}

      {selectedStudent && (
        <StudentModal
          student={selectedStudent}
          onClose={() => setSelectedStudent(null)}
          onUpdate={fetchStudents}
        />
      )}
    </div>
  );
}