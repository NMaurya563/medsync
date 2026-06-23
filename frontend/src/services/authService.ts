import type { AuthUser, UserRole } from "../types";
const users: Record<UserRole, AuthUser> = {
  patient: {
    id: "user-patient",
    name: "Alex Morgan",
    email: "alex@example.com",
    role: "patient",
    phone: "+91 98765 43210",
  },
  seller: {
    id: "user-seller",
    name: "Asha Pharmacy",
    email: "seller@example.com",
    role: "seller",
    phone: "+91 98765 00001",
  },
  caregiver: {
    id: "user-caregiver",
    name: "Priya Morgan",
    email: "caregiver@example.com",
    role: "caregiver",
    phone: "+91 98765 00002",
  },
  admin: {
    id: "user-admin",
    name: "MedSync Admin",
    email: "admin@example.com",
    role: "admin",
    phone: "+91 98765 00003",
  },
};
export const authService = {
  login: async (
    email: string,
    role: UserRole = email.includes("seller")
      ? "seller"
      : email.includes("caregiver")
        ? "caregiver"
        : email.includes("admin")
          ? "admin"
          : "patient",
  ) => ({ ...users[role], email }),
  signup: async (name: string, email: string, role: UserRole) => ({
    ...users[role],
    name,
    email,
  }),
  getUser: () => {
    const raw = localStorage.getItem("medsync:auth");
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  },
  saveUser: (user: AuthUser | null) => {
    if (user) localStorage.setItem("medsync:auth", JSON.stringify(user));
    else localStorage.removeItem("medsync:auth");
  },
};
