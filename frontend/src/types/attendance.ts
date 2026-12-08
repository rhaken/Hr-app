export type AttendanceType = "CHECK_IN" | "CHECK_OUT" | "WFH_LOG";

export interface Attendance {
  id: string;
  employeeId?: string;
  employeeName?: string;
  employeeCode?: string;
  email?: string;
  attendanceType: AttendanceType;
  attendanceDate: string;
  notes?: string;
  photoId?: string;
  createdAt?: string;
  photoUrl?: string;
}

export interface AttendancePage {
  data: Attendance[];
  total: number;
  page: number;
  limit: number;
}
