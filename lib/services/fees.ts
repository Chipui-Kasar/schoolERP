import type { AppUserProfile, FeeRecord, PaymentRecord } from "@/lib/types";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getAccessibleClasses, getClassLabel, getStudentRecord } from "@/lib/services/shared";

function normalizeFeeRecords(
  feeRows: Array<{
    id: string;
    title: string;
    amount: string | number;
    due_date: string;
    status: "pending" | "partial" | "paid" | "overdue";
    student_id: string;
    class_id: string;
  }>,
  studentMap: Map<string, { fullName: string; classId: string }>,
  classMap: Map<string, string>,
  paymentRows: Array<{ fee_id: string; amount: string | number }>,
) {
  const paymentTotals = new Map<string, number>();

  paymentRows.forEach((payment) => {
    paymentTotals.set(
      payment.fee_id,
      (paymentTotals.get(payment.fee_id) ?? 0) + Number(payment.amount),
    );
  });

  return feeRows.map(
    (fee): FeeRecord => {
      const paidAmount = paymentTotals.get(fee.id) ?? 0;
      const student = studentMap.get(fee.student_id);

      return {
        id: fee.id,
        title: fee.title,
        amount: Number(fee.amount),
        dueDate: fee.due_date,
        status: fee.status,
        studentName: student?.fullName,
        className: classMap.get(fee.class_id),
        paidAmount,
        dueAmount: Math.max(Number(fee.amount) - paidAmount, 0),
      };
    },
  );
}

export async function getFeesPageData(profile: AppUserProfile) {
  const supabase = await createServerSupabaseClient();

  if (profile.role === "student") {
    const student = await getStudentRecord(profile);

    if (!student) {
      return {
        mode: "student" as const,
        fees: [] as FeeRecord[],
        payments: [] as PaymentRecord[],
      };
    }

    const [feesResult, paymentsResult] = await Promise.all([
      supabase
        .from("fees")
        .select("id, title, amount, due_date, status, student_id, class_id")
        .eq("student_id", student.id)
        .order("due_date", { ascending: true }),
      supabase
        .from("payments")
        .select("id, fee_id, student_id, amount, paid_on, method, reference_no")
        .eq("student_id", student.id)
        .order("paid_on", { ascending: false })
        .limit(20),
    ]);

    const fees = normalizeFeeRecords(
      feesResult.data ?? [],
      new Map([[student.id, { fullName: student.fullName, classId: student.classId }]]),
      new Map<string, string>(),
      paymentsResult.data ?? [],
    );

    const payments = (paymentsResult.data ?? []).map(
      (row): PaymentRecord => ({
        id: row.id,
        feeId: row.fee_id,
        studentId: row.student_id,
        amount: Number(row.amount),
        paidOn: row.paid_on,
        method: row.method,
        referenceNo: row.reference_no,
      }),
    );

    return {
      mode: "student" as const,
      fees,
      payments,
    };
  }

  const classes = await getAccessibleClasses(profile);
  const classMap = new Map(classes.map((item) => [item.id, getClassLabel(item)]));
  const classIds = classes.map((item) => item.id);

  let studentsQuery = supabase
    .from("students")
    .select("id, first_name, last_name, class_id")
    .order("first_name");

  if (profile.schoolId) {
    studentsQuery = studentsQuery.eq("school_id", profile.schoolId);
  }

  if (classIds.length && profile.role === "teacher") {
    studentsQuery = studentsQuery.in("class_id", classIds);
  }

  let feeQuery = supabase
    .from("fees")
    .select("id, title, amount, due_date, status, student_id, class_id")
    .order("due_date", { ascending: false })
    .limit(20);

  if (profile.schoolId) {
    feeQuery = feeQuery.eq("school_id", profile.schoolId);
  }

  if (classes.length && profile.role === "teacher") {
    feeQuery = feeQuery.in(
      "class_id",
      classes.map((item) => item.id),
    );
  }

  const [{ data: feeRows }, { data: accessibleStudentRows }] = await Promise.all([
    feeQuery,
    studentsQuery,
  ]);
  const feeIds = (feeRows ?? []).map((row) => row.id);
  const [paymentsResult] = await Promise.all([
    feeIds.length
      ? supabase
          .from("payments")
          .select("id, fee_id, student_id, amount, paid_on, method, reference_no")
          .in("fee_id", feeIds)
      : Promise.resolve({ data: [] as Array<{
          id: string;
          fee_id: string;
          student_id: string;
          amount: string | number;
          paid_on: string;
          method: string;
          reference_no: string | null;
        }> }),
  ]);

  const studentMap = new Map(
    (accessibleStudentRows ?? []).map((row) => [
      row.id,
      {
        fullName: `${row.first_name} ${row.last_name}`.trim(),
        classId: row.class_id,
      },
    ]),
  );

  const payments = (paymentsResult.data ?? [])
    .sort((a, b) => b.paid_on.localeCompare(a.paid_on))
    .slice(0, 20)
    .map(
      (row): PaymentRecord => ({
        id: row.id,
        feeId: row.fee_id,
        studentId: row.student_id,
        amount: Number(row.amount),
        paidOn: row.paid_on,
        method: row.method,
        referenceNo: row.reference_no,
      }),
    );

  const students = (accessibleStudentRows ?? []).map((row) => ({
    id: row.id,
    name: `${row.first_name} ${row.last_name}`.trim(),
    classId: row.class_id,
  }));

  return {
    mode: "manager" as const,
    classes,
    students,
    fees: normalizeFeeRecords(
      feeRows ?? [],
      studentMap,
      classMap,
      paymentsResult.data ?? [],
    ),
    payments,
  };
}
