import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { AppUserProfile, ClassOption } from "@/lib/types";

function mapClassOption(row: {
  id: string;
  name: string;
  section: string;
  academic_year: string;
}): ClassOption {
  return {
    id: row.id,
    name: row.name,
    section: row.section,
    academicYear: row.academic_year,
  };
}

export async function getTeacherId(profile: AppUserProfile) {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("teachers")
    .select("id")
    .eq("user_id", profile.id)
    .maybeSingle();

  return data?.id ?? null;
}

export async function getStudentRecord(profile: AppUserProfile) {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("students")
    .select("id, class_id, first_name, last_name, admission_no")
    .eq("user_id", profile.id)
    .maybeSingle();

  if (!data) {
    return null;
  }

  return {
    id: data.id,
    classId: data.class_id,
    admissionNo: data.admission_no,
    fullName: `${data.first_name} ${data.last_name}`.trim(),
  };
}

export async function getAccessibleClasses(profile: AppUserProfile) {
  const supabase = await createServerSupabaseClient();

  if (profile.role === "student") {
    const student = await getStudentRecord(profile);

    if (!student?.classId) {
      return [] as ClassOption[];
    }

    const { data } = await supabase
      .from("classes")
      .select("id, name, section, academic_year")
      .eq("id", student.classId)
      .order("name");

    return (data ?? []).map(mapClassOption);
  }

  if (!profile.schoolId) {
    return [] as ClassOption[];
  }

  if (profile.role === "teacher") {
    const teacherId = await getTeacherId(profile);

    if (!teacherId) {
      return [] as ClassOption[];
    }

    const { data: assignments } = await supabase
      .from("teacher_class_assignments")
      .select("class_id")
      .eq("teacher_id", teacherId);

    const classIds = [...new Set((assignments ?? []).map((row) => row.class_id))];

    if (!classIds.length) {
      return [] as ClassOption[];
    }

    const { data } = await supabase
      .from("classes")
      .select("id, name, section, academic_year")
      .eq("school_id", profile.schoolId)
      .in("id", classIds)
      .order("name");

    return (data ?? []).map(mapClassOption);
  }

  const { data } = await supabase
    .from("classes")
    .select("id, name, section, academic_year")
    .eq("school_id", profile.schoolId)
    .order("name");

  return (data ?? []).map(mapClassOption);
}

export function getClassLabel(classroom: ClassOption) {
  return `${classroom.name} ${classroom.section} • ${classroom.academicYear}`;
}
