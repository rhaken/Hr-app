import type { RoleName } from './auth';
import type { AttendanceType } from './attendance';
export interface PageResponse<T> { data: T[]; meta: { total: number; page: number; limit: number; totalPages: number }; }
export interface EmployeeResponse { id: string; employeeCode: string; fullName: string; email: string; department: string | null; position: string | null; role: { id: number; name: RoleName; description: string | null }; isActive: boolean; createdAt: string; updatedAt: string; }
export interface AttendanceResponse { id: string; employeeId: string; employeeNameSnapshot: string; departmentSnapshot: string | null; attendanceType: AttendanceType; attendanceDate: string; recordedAt: string; notes: string | null; createdAt: string; photos: { id: string; fileUrl: string; mimeType: string; fileSize: number; uploadedAt: string }[]; }
