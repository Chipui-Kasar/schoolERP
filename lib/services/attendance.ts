import { subDays } from "date-fns";
import type {
  AppUserProfile,
  AttendanceReportRow,
  AttendanceSheetRow,
} from "@/lib/types";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getAccessibleClasses, getStudentRecord } from "@/lib/services/shared";

export async function getAttendancePageData(
  profile: AppUserProfile,
  selectedClassId?: string,
  selectedDate?: string,
) {
  const supabase = await createServerSupabaseClient();
  const date = selectedDate ?? new Date().toISOString().slice(0, 10);

  if (profile.role === "student") {
    const student = await getStudentRecord(profile);

    if (!student) {
      return {
        mode: "student" as const,
        metrics: {
          attendanceRate: 0,
          presentCount: 0,
          absentCount: 0,
          lateCount: 0,
        },
        recentEntries: [] as Array<{ date: string; status: string }>,
      };
    }

    const { data } = await supabase
      .from("attendance")
      .select("attendance_date, status")
      .eq("student_id", student.id)
      .order("attendance_date", { ascending: false })
      .limit(45);

    const rows = data ?? [];
    const presentCount = rows.filter((row) =>
      ["present", "late", "excused"].includes(row.status),
    ).length;
    const absentCount = rows.filter((row) => row.status === "absent").length;
    const lateCount = rows.filter((row) => row.status === "late").length;

    return {
      mode: "student" as const,
      metrics: {
        attendanceRate: rows.length ? (presentCount / rows.length) * 100 : 0,
        presentCount,
        absentCount,
        lateCount,
      },
      recentEntries: rows.map((row) => ({
        date: row.attendance_date,
        status: row.status,
      })),
    };
  }

  const classes = await getAccessibleClasses(profile);
  const activeClassId = selectedClassId ?? classes[0]?.id ?? null;

  if (!activeClassId) {
    return {
      mode: "manager" as const,
      classes,
      selectedClassId: null,
      selectedDate: date,
      sheet: [] as AttendanceSheetRow[],
      reports: [] as AttendanceReportRow[],
    };
  }

  const [studentsResult, attendanceResult, reportResult] = await Promise.all([
    supabase
      .from("students")
      .select("id, admission_no, first_name, last_name")
      .eq("class_id", activeClassId)
      .order("first_name"),
    supabase
      .from("attendance")
      .select("student_id, status")
      .eq("class_id", activeClassId)
      .eq("attendance_date", date),
    supabase
      .from("attendance")
      .select("student_id, status")
      .eq("class_id", activeClassId)
      .gte("attendance_date", subDays(new Date(), 30).toISOString().slice(0, 10)),
  ]);

  const attendanceMap = new Map(
    (attendanceResult.data ?? []).map((row) => [row.student_id, row.status]),
  );

  const sheet = (studentsResult.data ?? []).map(
    (student): AttendanceSheetRow => ({
      studentId: student.id,
      studentName: `${student.first_name} ${student.last_name}`.trim(),
      admissionNo: student.admission_no,
      status: attendanceMap.get(student.id) ?? "present",
    }),
  );

  const reportAggregation = new Map<
    string,
    Omit<AttendanceReportRow, "attendanceRate">
  >();

  sheet.forEach((student) => {
    reportAggregation.set(student.studentId, {
      studentId: student.studentId,
      studentName: student.studentName,
      presentCount: 0,
      absentCount: 0,
      lateCount: 0,
      excusedCount: 0,
    });
  });

  (reportResult.data ?? []).forEach((row) => {
    const entry = reportAggregation.get(row.student_id);

    if (!entry) {
      return;
    }

    if (row.status === "present") {
      entry.presentCount += 1;
    } else if (row.status === "absent") {
      entry.absentCount += 1;
    } else if (row.status === "late") {
      entry.lateCount += 1;
    } else if (row.status === "excused") {
      entry.excusedCount += 1;
    }
  });

  const reports = [...reportAggregation.values()].map(
    (row): AttendanceReportRow => {
      const total =
        row.presentCount + row.absentCount + row.lateCount + row.excusedCount;
      const positive = row.presentCount + row.lateCount + row.excusedCount;

      return {
        ...row,
        attendanceRate: total ? (positive / total) * 100 : 0,
      };
    },
  );

  return {
    mode: "manager" as const,
    classes,
    selectedClassId: activeClassId,
    selectedDate: date,
    sheet,
    reports,
  };
}
