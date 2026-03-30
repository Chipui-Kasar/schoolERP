import type { AppUserProfile, ExamRecord, ResultRecord } from "@/lib/types";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getAccessibleClasses, getClassLabel, getStudentRecord } from "@/lib/services/shared";
import { unwrapRelation } from "@/lib/utils";

export async function getResultsPageData(
  profile: AppUserProfile,
  selectedExamId?: string,
) {
  const supabase = await createServerSupabaseClient();

  if (profile.role === "student") {
    const student = await getStudentRecord(profile);

    if (!student) {
      return {
        mode: "student" as const,
        results: [] as ResultRecord[],
      };
    }

    const { data } = await supabase
      .from("results")
      .select(
        "id, exam_id, student_id, subject_name, marks_obtained, max_marks, grade, remarks, exam:exams(title)",
      )
      .eq("student_id", student.id)
      .order("created_at", { ascending: false });

    return {
      mode: "student" as const,
      results: (data ?? []).map(
        (row): ResultRecord => ({
          id: row.id,
          examId: row.exam_id,
          examTitle:
            unwrapRelation(
              row.exam as { title?: string } | Array<{ title?: string }> | null,
            )?.title ?? "Exam",
          studentId: row.student_id,
          studentName: student.fullName,
          subjectName: row.subject_name,
          marksObtained: Number(row.marks_obtained),
          maxMarks: Number(row.max_marks),
          grade: row.grade,
          remarks: row.remarks,
        }),
      ),
    };
  }

  const classes = await getAccessibleClasses(profile);
  const classMap = new Map(classes.map((item) => [item.id, getClassLabel(item)]));

  let examQuery = supabase
    .from("exams")
    .select("id, title, term, exam_date, class_id, max_marks, published_at")
    .order("exam_date", { ascending: false })
    .limit(20);

  if (profile.schoolId) {
    examQuery = examQuery.eq("school_id", profile.schoolId);
  }

  if (classes.length && profile.role === "teacher") {
    examQuery = examQuery.in(
      "class_id",
      classes.map((item) => item.id),
    );
  }

  const { data: examRows } = await examQuery;

  const exams = (examRows ?? []).map(
    (row): ExamRecord => ({
      id: row.id,
      title: row.title,
      term: row.term,
      examDate: row.exam_date,
      classId: row.class_id,
      classLabel: classMap.get(row.class_id) ?? "Unassigned class",
      maxMarks: Number(row.max_marks),
      isPublished: Boolean(row.published_at),
    }),
  );

  const activeExam = exams.find((exam) => exam.id === selectedExamId) ?? exams[0] ?? null;

  if (!activeExam) {
    return {
      mode: "manager" as const,
      classes,
      exams,
      selectedExam: null as ExamRecord | null,
      students: [] as Array<{ id: string; name: string }>,
      results: [] as ResultRecord[],
    };
  }

  const [studentsResult, resultsResult] = await Promise.all([
    supabase
      .from("students")
      .select("id, first_name, last_name")
      .eq("class_id", activeExam.classId)
      .order("first_name"),
    supabase
      .from("results")
      .select(
        "id, exam_id, student_id, subject_name, marks_obtained, max_marks, grade, remarks",
      )
      .eq("exam_id", activeExam.id)
      .order("subject_name"),
  ]);

  const studentMap = new Map(
    (studentsResult.data ?? []).map((row) => [
      row.id,
      `${row.first_name} ${row.last_name}`.trim(),
    ]),
  );

  return {
    mode: "manager" as const,
    classes,
    exams,
    selectedExam: activeExam,
    students: [...studentMap.entries()].map(([id, name]) => ({ id, name })),
    results: (resultsResult.data ?? []).map(
      (row): ResultRecord => ({
        id: row.id,
        examId: row.exam_id,
        examTitle: activeExam.title,
        studentId: row.student_id,
        studentName: studentMap.get(row.student_id) ?? "Student",
        subjectName: row.subject_name,
        marksObtained: Number(row.marks_obtained),
        maxMarks: Number(row.max_marks),
        grade: row.grade,
        remarks: row.remarks,
      }),
    ),
  };
}
