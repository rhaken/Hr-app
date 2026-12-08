export function asRecord(value: unknown): Record<string, unknown> {
  if (value && typeof value === "object") return value as Record<string, unknown>;
  return {};
}

export function unwrapList<T>(payload: unknown): { items: T[]; total: number } {
  const root = asRecord(payload);
  const nested = asRecord(root.data);
  const list = Array.isArray(payload)
    ? payload
    : Array.isArray(root.data)
      ? root.data
      : Array.isArray(nested.items)
        ? nested.items
        : Array.isArray(nested.data)
          ? nested.data
          : Array.isArray(root.items)
            ? root.items
            : [];
  const total = Number(root.total ?? asRecord(root.meta).total ?? nested.total ?? list.length);
  return { items: list as T[], total };
}

export function normalizeUser(raw: unknown) {
  const root = asRecord(raw);
  const user = asRecord(root.user ?? root.data ?? root);
  const role = String(user.roleName ?? asRecord(user.role).name ?? user.role ?? "").toUpperCase();
  return {
    id: String(user.id ?? user.employeeId ?? ""),
    email: String(user.email ?? ""),
    fullName: String(user.fullName ?? user.name ?? user.email ?? "User"),
    roleName: (role === "HR" || role === "ADMIN" ? "HR" : "EMPLOYEE") as "HR" | "EMPLOYEE",
    employeeCode: user.employeeCode ? String(user.employeeCode) : undefined,
    department: user.department ? String(user.department) : undefined,
    position: user.position ? String(user.position) : undefined,
  };
}
