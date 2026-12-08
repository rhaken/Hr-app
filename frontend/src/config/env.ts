function cleanUrl(value: string | undefined, fallback: string) { return (value || fallback).replace(/\/+$/, ''); }
export const env = {
  authApiUrl: cleanUrl(import.meta.env.VITE_AUTH_API_URL, 'http://localhost:3003'),
  employeeApiUrl: cleanUrl(import.meta.env.VITE_EMPLOYEE_API_URL, 'http://localhost:3001'),
  attendanceApiUrl: cleanUrl(import.meta.env.VITE_ATTENDANCE_API_URL, 'http://localhost:3002'),
};
