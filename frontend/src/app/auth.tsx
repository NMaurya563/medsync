import { createContext, useContext, useState, type ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { authService } from "../services/authService";
import type { AuthUser, UserRole } from "../types";

interface AuthContextValue {
  user: AuthUser | null;
  login: (
    email: string,
    password: string,
    role?: UserRole,
  ) => Promise<AuthUser>;
  signup: (
    name: string,
    email: string,
    password: string,
    role: UserRole,
  ) => Promise<AuthUser>;
  logout: () => void;
}
const AuthContext = createContext<AuthContextValue | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() =>
    authService.getUser(),
  );
  const login = async (email: string, _password: string, role?: UserRole) => {
    const next = await authService.login(email, role);
    authService.saveUser(next);
    setUser(next);
    return next;
  };
  const signup = async (
    name: string,
    email: string,
    _password: string,
    role: UserRole,
  ) => {
    const next = await authService.signup(name, email, role);
    authService.saveUser(next);
    setUser(next);
    return next;
  };
  const logout = () => {
    authService.saveUser(null);
    setUser(null);
  };
  return (
    <AuthContext.Provider value={{ user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
export function routeForRole(role: UserRole): string {
  return role === "seller"
    ? "/seller"
    : role === "caregiver"
      ? "/care-circle"
      : role === "admin"
        ? "/admin"
        : "/dashboard";
}
export function ProtectedRoute({
  children,
  roles,
}: {
  children: ReactNode;
  roles?: UserRole[];
}) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user)
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (roles && !roles.includes(user.role))
    return <Navigate to={routeForRole(user.role)} replace />;
  return <>{children}</>;
}
