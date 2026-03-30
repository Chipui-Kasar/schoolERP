export type RoleSlug = "super_admin" | "school_admin" | "teacher" | "student";
export type DashboardRange = "daily" | "weekly" | "monthly" | "yearly";
export type AttendanceStatus = "present" | "absent" | "late" | "excused";
export type AnnouncementScope =
  | "school"
  | "admins"
  | "teachers"
  | "students"
  | "class";

export interface SchoolSummary {
  id: string;
  name: string;
  slug: string;
}

export interface AppUserProfile {
  id: string;
  email: string;
  fullName: string;
  schoolId: string | null;
  school: SchoolSummary | null;
  role: RoleSlug;
  roleLabel: string;
}

export interface NavItem {
  href: string;
  label: string;
  roles: RoleSlug[];
}

export interface ClassOption {
  id: string;
  name: string;
  section: string;
  academicYear: string;
}

export interface StudentRecord {
  id: string;
  schoolId: string;
  userId: string | null;
  admissionNo: string;
  firstName: string;
  lastName: string;
  fullName: string;
  classId: string;
  className: string;
  section: string;
  academicYear: string;
  dateOfBirth: string | null;
  parentName: string;
  parentPhone: string | null;
  parentEmail: string | null;
  guardianRelation: string | null;
  active: boolean;
}

export interface AttendanceSheetRow {
  studentId: string;
  studentName: string;
  admissionNo: string;
  status: AttendanceStatus;
}

export interface AttendanceReportRow {
  studentId: string;
  studentName: string;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  excusedCount: number;
  attendanceRate: number;
}

export interface DashboardMetric {
  label: string;
  value: string;
  helpText: string;
  trend?: string;
}

export interface TrendPoint {
  label: string;
  attendance: number;
  feeCollection: number;
  admissions: number;
}

export interface AnnouncementRecord {
  id: string;
  schoolId: string;
  title: string;
  body: string;
  scope: AnnouncementScope;
  targetClassId: string | null;
  pinned: boolean;
  publishAt: string;
  postedBy: string;
}

export interface AdminDashboardData {
  variant: "admin";
  metrics: DashboardMetric[];
  trends: TrendPoint[];
  announcements: AnnouncementRecord[];
}

export interface TeacherDashboardData {
  variant: "teacher";
  metrics: DashboardMetric[];
  classes: ClassOption[];
  announcements: AnnouncementRecord[];
}

export interface StudentDashboardData {
  variant: "student";
  metrics: DashboardMetric[];
  announcements: AnnouncementRecord[];
  upcomingFees: FeeRecord[];
  latestResults: ResultRecord[];
}

export type DashboardData =
  | AdminDashboardData
  | TeacherDashboardData
  | StudentDashboardData;

export interface FeeRecord {
  id: string;
  title: string;
  amount: number;
  dueDate: string;
  status: "pending" | "partial" | "paid" | "overdue";
  studentName?: string;
  className?: string;
  paidAmount: number;
  dueAmount: number;
}

export interface PaymentRecord {
  id: string;
  feeId: string;
  studentId: string;
  amount: number;
  paidOn: string;
  method: string;
  referenceNo: string | null;
}

export interface ExamRecord {
  id: string;
  title: string;
  term: string;
  examDate: string;
  classId: string;
  classLabel: string;
  maxMarks: number;
  isPublished: boolean;
}

export interface ResultRecord {
  id: string;
  examId: string;
  examTitle: string;
  studentId: string;
  studentName: string;
  subjectName: string;
  marksObtained: number;
  maxMarks: number;
  grade: string | null;
  remarks: string | null;
}
