import { env } from "../config/env";
import type { Employee, EmployeePayload, Paginated } from "../types/employee";
import type { EmployeeResponse, PageResponse } from '../types/api';
function mapEmployee(row: EmployeeResponse): Employee { return { ...row, department: row.department ?? undefined, position: row.position ?? undefined, roleName: row.role.name }; }
import { queryString, request } from "./http";

export const employeeService = {
  async list(params: { page?: number; limit?: number; search?: string; isActive?: boolean } = {}): Promise<Paginated<Employee>> {
    const result = await request<PageResponse<EmployeeResponse>>(env.employeeApiUrl, `/employees${queryString(params)}`);
    return { data: result.data.map(mapEmployee), ...result.meta };
  },
  get(id: string) {
    return request<EmployeeResponse>(env.employeeApiUrl, `/employees/${id}`).then(mapEmployee);
  },
  create(payload: EmployeePayload) {
    return request<EmployeeResponse>(env.employeeApiUrl, "/employees", { method: "POST", body: JSON.stringify(payload) }).then(mapEmployee);
  },
  update(id: string, payload: Partial<EmployeePayload>) {
    return request<EmployeeResponse>(env.employeeApiUrl, `/employees/${id}`, { method: "PATCH", body: JSON.stringify(payload) }).then(mapEmployee);
  },
  remove(id: string) {
    return request<void>(env.employeeApiUrl, `/employees/${id}`, { method: "DELETE" });
  },
};
