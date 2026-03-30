import type { AppUserProfile, StudentRecord } from "@/lib/types";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getAccessibleClasses } from "@/lib/services/shared";
import { unwrapRelation } from "@/lib/utils";

export async function getStudentsPageData(
  profile: AppUserProfile,
  editStudentId?: string,
) {
  const supabase = await createServerSupabaseClient();
  const classes = await getAccessibleClasses(profile);

  if (!classes.length && profile.role !== "super_admin") {
    return {
      classes,
      students: [] as StudentRecord[],
      selectedStudent: null as StudentRecord | null,
    };
  }

  let query = supabase
    .from("students")
    .select(
      "id, school_id, user_id, admission_no, first_name, last_name, class_id, date_of_birth, parent_name, parent_phone, parent_email, guardian_relation, active, class:classes(name, section, academic_year)",
    )
    .order("first_name");

  if (profile.schoolId) {
    query = query.eq("school_id", profile.schoolId);
  }

  if (classes.length) {
    query = query.in(
      "class_id",
      classes.map((item) => item.id),
    );
  }

  const { data } = await query;

  const students = (data ?? []).map((row): StudentRecord => {
    const classroom = unwrapRelation(
      row.class as
        | { name?: string; section?: string; academic_year?: string }
        | Array<{ name?: string; section?: string; academic_year?: string }>
        | null,
    );

    return {
      id: row.id,
      schoolId: row.school_id,
      userId: row.user_id,
      admissionNo: row.admission_no,
      firstName: row.first_name,
      lastName: row.last_name,
      fullName: `${row.first_name} ${row.last_name}`.trim(),
      classId: row.class_id,
      className: classroom?.name ?? "Unknown",
      section: classroom?.section ?? "-",
      academicYear: classroom?.academic_year ?? "-",
      dateOfBirth: row.date_of_birth,
      parentName: row.parent_name,
      parentPhone: row.parent_phone,
      parentEmail: row.parent_email,
      guardianRelation: row.guardian_relation,
      active: row.active,
    };
  });

  return {
    classes,
    students,
    selectedStudent:
      students.find((student) => student.id === editStudentId) ?? null,
  };
}
