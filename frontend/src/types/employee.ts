import type { RoleName } from "./auth";

export interface Employee {
  id: string;
  employeeCode?: string;
  fullName: string;
  email: string;
  department?: string;
  position?: string;
  roleName: RoleName;
  isActive: boolean;
  createdAt?: string;
}

export interface EmployeePayload {
  fullName: string;
  email: string;
  password?: string;
  department?: string;
  position?: string;
  roleName: RoleName;
  isActive: boolean;
}

export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}
