export type RoleName = 'HR' | 'EMPLOYEE';
export interface AuthUser {
  id: string; email: string; fullName: string; roleName: RoleName;
  employeeCode?: string; department?: string; position?: string;
}
export interface LoginPayload { email: string; password: string; }
export interface LoginResponse {
  access_token: string;
  expires_in: number;
  user: { id: string; email: string; fullName: string; role: RoleName; employeeCode: string; department: string | null; position: string | null; };
}
