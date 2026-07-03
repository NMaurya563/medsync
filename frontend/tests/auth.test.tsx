import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import { AuthProvider, ProtectedRoute } from "../src/app/auth";
import { authService } from "../src/services/authService";

function renderGuard() {
  return render(
    <MemoryRouter initialEntries={["/private"]}>
      <AuthProvider>
        <Routes>
          <Route path="/private" element={<ProtectedRoute><span>Private content</span></ProtectedRoute>} />
          <Route path="/login" element={<span>Login screen</span>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe("protected routing", () => {
  beforeEach(() => localStorage.clear());

  it("redirects signed-out visitors to login", () => {
    renderGuard();
    expect(screen.getByText("Login screen")).toBeInTheDocument();
    expect(screen.queryByText("Private content")).not.toBeInTheDocument();
  });

  it("allows a persisted authenticated session into the protected page", () => {
    authService.saveUser({ id: "user-patient", name: "Test Patient", email: "test@example.com", role: "patient", phone: "+91 90000 00000" });
    renderGuard();
    expect(screen.getByText("Private content")).toBeInTheDocument();
    expect(screen.queryByText("Login screen")).not.toBeInTheDocument();
  });
});
