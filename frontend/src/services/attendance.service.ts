import { env } from "../config/env";
import type { Attendance, AttendancePage, AttendanceType } from "../types/attendance";
import type { AttendanceResponse, PageResponse } from '../types/api';
function mapAttendance(row: AttendanceResponse): Attendance { return { ...row, notes: row.notes ?? undefined, employeeName: row.employeeNameSnapshot, attendanceDate: row.attendanceDate.slice(0, 10), photoId: row.photos[0]?.id, photoUrl: row.photos[0]?.fileUrl }; }
import { queryString, request, requestResponse } from "./http";


export const attendanceService = {
  async checkIn(input: { photo: File; attendanceType: AttendanceType; notes?: string; attendanceDate?: string }) {
    const form = new FormData();
    form.append("photo", input.photo);
    form.append("attendanceType", input.attendanceType);
    if (input.notes) form.append("notes", input.notes);
    if (input.attendanceDate) form.append("attendanceDate", input.attendanceDate);
    return request<AttendanceResponse>(env.attendanceApiUrl, "/attendances", { method: "POST", body: form }).then(mapAttendance);
  },
  async mine(params: { page?: number; limit?: number; attendanceDate?: string } = {}): Promise<AttendancePage> {
    const result = await request<PageResponse<AttendanceResponse>>(env.attendanceApiUrl, `/attendances/me${queryString(params)}`);
    return { data: result.data.map(mapAttendance), ...result.meta };
  },
  async all(params: { page?: number; limit?: number; attendanceDate?: string } = {}): Promise<AttendancePage> {
    const result = await request<PageResponse<AttendanceResponse>>(env.attendanceApiUrl, `/attendances${queryString(params)}`);
    return { data: result.data.map(mapAttendance), ...result.meta };
  },
  photoUrl(photoId: string) {
    return `${env.attendanceApiUrl}/attendances/photos/${encodeURIComponent(photoId)}`;
  },
  async photoBlobUrl(photoId: string) {
    const response = await requestResponse(env.attendanceApiUrl, `/attendances/photos/${encodeURIComponent(photoId)}`);
    if (!response.ok) throw new Error("Foto absensi tidak dapat dimuat.");
    return URL.createObjectURL(await response.blob());
  },
};
