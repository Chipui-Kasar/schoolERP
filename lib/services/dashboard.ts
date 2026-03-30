import type {
  AppUserProfile,
  DashboardData,
  DashboardMetric,
  DashboardRange,
  FeeRecord,
  ResultRecord,
  TrendPoint,
} from "@/lib/types";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getAnnouncementsForProfile } from "@/lib/services/announcements";
import { getAccessibleClasses, getStudentRecord } from "@/lib/services/shared";
import { formatCurrency, formatPercentage, unwrapRelation } from "@/lib/utils";

const validRanges: DashboardRange[] = ["daily", "weekly", "monthly", "yearly"];

export function resolveDashboardRange(value?: string): DashboardRange {
  return validRanges.includes(value as DashboardRange)
    ? (value as DashboardRange)
    : "monthly";
}

function makeMetric(
  label: string,
  value: string,
  helpText: string,
  trend?: string,
): DashboardMetric {
  return { label, value, helpText, trend };
}

export async function getDashboardData(
  profile: AppUserProfile,
  range: DashboardRange,
): Promise<DashboardData> {
  if (profile.role === "student") {
    return getStudentDashboard(profile);
  }

  if (profile.role === "teacher") {
    return getTeacherDashboard(profile);
  }

  return getAdminDashboard(profile, range);
}

async function getAdminDashboard(
  profile: AppUserProfile,
  range: DashboardRange,
): Promise<DashboardData> {
  const supabase = await createServerSupabaseClient();
  const [metricsResult, trendsResult, announcements] = await Promise.all([
    supabase.rpc("get_dashboard_metrics", {
      p_range: range,
      p_school_id: profile.schoolId,
    }),
    supabase.rpc("get_dashboard_trends", {
      p_range: range,
      p_school_id: profile.schoolId,
    }),
    getAnnouncementsForProfile(profile, 6),
  ]);

  const metricsPayload = (metricsResult.data ?? {}) as {
    total_students?: number;
    attendance_percentage?: number;
    fee_collection?: number;
    outstanding_amount?: number;
  };

  const metrics = [
    makeMetric(
      "Total students",
      `${metricsPayload.total_students ?? 0}`,
      "Active enrolments in the tenant workspace.",
    ),
    makeMetric(
      "Attendance %",
      formatPercentage(metricsPayload.attendance_percentage ?? 0),
      "Average attendance within the selected time range.",
    ),
    makeMetric(
      "Fee collection",
      formatCurrency(metricsPayload.fee_collection ?? 0),
      "Collected payments in the selected time range.",
    ),
    makeMetric(
      "Outstanding dues",
      formatCurrency(metricsPayload.outstanding_amount ?? 0),
      "Pending or overdue balances still open.",
    ),
  ];

  const trends = (trendsResult.data ?? []).map(
    (row: {
      bucket_label: string;
      attendance_rate: number | string | null;
      fee_collection: number | string | null;
      new_admissions: number | string | null;
    }): TrendPoint => ({
      label: row.bucket_label,
      attendance: Number(row.attendance_rate ?? 0),
      feeCollection: Number(row.fee_collection ?? 0),
      admissions: Number(row.new_admissions ?? 0),
    }),
  );

  return {
    variant: "admin",
    metrics,
    trends,
    announcements,
  };
}

async function getTeacherDashboard(profile: AppUserProfile): Promise<DashboardData> {
  const supabase = await createServerSupabaseClient();
  const [classes, announcements] = await Promise.all([
    getAccessibleClasses(profile),
    getAnnouncementsForProfile(profile, 6),
  ]);

  const classIds = classes.map((item) => item.id);

  const [studentsResult, attendanceResult] = await Promise.all([
    classIds.length
      ? supabase
          .from("students")
          .select("id", { count: "exact", head: true })
          .in("class_id", classIds)
      : Promise.resolve({ count: 0 }),
    supabase
      .from("attendance")
      .select("id", { count: "exact", head: true })
      .eq("marked_by", profile.id)
      .eq("attendance_date", new Date().toISOString().slice(0, 10)),
  ]);

  const metrics = [
    makeMetric(
      "Assigned classes",
      `${classes.length}`,
      "Classes this teacher can operate on.",
    ),
    makeMetric(
      "Students covered",
      `${studentsResult.count ?? 0}`,
      "Current roster across assigned classes.",
    ),
    makeMetric(
      "Entries marked today",
      `${attendanceResult.count ?? 0}`,
      "Attendance rows recorded today.",
    ),
    makeMetric(
      "Announcements",
      `${announcements.length}`,
      "Latest notices visible to this teacher.",
    ),
  ];

  return {
    variant: "teacher",
    metrics,
    classes,
    announcements,
  };
}

async function getStudentDashboard(profile: AppUserProfile): Promise<DashboardData> {
  const supabase = await createServerSupabaseClient();
  const student = await getStudentRecord(profile);
  const announcements = await getAnnouncementsForProfile(profile, 6);

  if (!student) {
    return {
      variant: "student",
      metrics: [
        makeMetric("Attendance", "0.0%", "No attendance records found."),
        makeMetric("Outstanding fees", formatCurrency(0), "No dues available."),
        makeMetric("Latest grade", "N/A", "No published results yet."),
      ],
      announcements,
      upcomingFees: [],
      latestResults: [],
    };
  }

  const [attendanceRows, feeRows, resultRows] = await Promise.all([
    supabase
      .from("attendance")
      .select("status")
      .eq("student_id", student.id)
      .order("attendance_date", { ascending: false })
      .limit(60),
    supabase
      .from("fees")
      .select("id, title, amount, due_date, status")
      .eq("student_id", student.id)
      .order("due_date", { ascending: true })
      .limit(4),
    supabase
      .from("results")
      .select(
        "id, exam_id, student_id, subject_name, marks_obtained, max_marks, grade, remarks, exam:exams(title)",
      )
      .eq("student_id", student.id)
      .order("created_at", { ascending: false })
      .limit(6),
  ]);

  const attendanceTotal = attendanceRows.data?.length ?? 0;
  const attendancePresent =
    attendanceRows.data?.filter((row) =>
      ["present", "late", "excused"].includes(row.status),
    ).length ?? 0;
  const attendanceRate = attendanceTotal
    ? (attendancePresent / attendanceTotal) * 100
    : 0;

  const upcomingFees = (feeRows.data ?? []).map(
    (row): FeeRecord => ({
      id: row.id,
      title: row.title,
      amount: Number(row.amount),
      dueDate: row.due_date,
      status: row.status,
      paidAmount: 0,
      dueAmount: Number(row.amount),
    }),
  );

  const latestResults = (resultRows.data ?? []).map(
    (row): ResultRecord => ({
      id: row.id,
      examId: row.exam_id,
      examTitle:
        unwrapRelation(row.exam as { title?: string } | Array<{ title?: string }> | null)
          ?.title ?? "Exam",
      studentId: row.student_id,
      studentName: student.fullName,
      subjectName: row.subject_name,
      marksObtained: Number(row.marks_obtained),
      maxMarks: Number(row.max_marks),
      grade: row.grade,
      remarks: row.remarks,
    }),
  );

  const metrics = [
    makeMetric(
      "Attendance",
      formatPercentage(attendanceRate),
      "Based on the latest attendance records.",
    ),
    makeMetric(
      "Upcoming fees",
      formatCurrency(
        upcomingFees.reduce((total, item) => total + item.amount, 0),
      ),
      "Next due items assigned to this student.",
    ),
    makeMetric(
      "Latest grade",
      latestResults[0]?.grade ?? "N/A",
      "Most recently published grade entry.",
    ),
  ];

  return {
    variant: "student",
    metrics,
    announcements,
    upcomingFees,
    latestResults,
  };
}
