import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { LandingPage } from "../src/pages/LandingPage";
import { LegalPage } from "../src/pages/LegalPage";

describe("product and launch rules", () => {
  it("describes the actual demo and exposes legal links", () => {
    render(<MemoryRouter><LandingPage/></MemoryRouter>);
    expect(screen.getByText("LOCAL DEVELOPMENT DEMO")).toBeInTheDocument();
    expect(screen.getByRole("link", {name:"Privacy policy"})).toHaveAttribute("href", "/privacy");
    expect(screen.getByRole("link", {name:"Terms and conditions"})).toHaveAttribute("href", "/terms");
    expect(screen.queryByText(/82|private by design|verified pharmacy/i)).not.toBeInTheDocument();
  });
  it.each(["privacy", "terms"] as const)("provides the %s page without authentication", kind => {
    render(<MemoryRouter><LegalPage kind={kind}/></MemoryRouter>);
    expect(screen.getByRole("heading", {level:1})).toHaveTextContent(kind === "privacy" ? "Privacy policy" : "Terms and conditions");
    expect(screen.getByText(/Development draft/)).toBeInTheDocument();
  });
  it("does not include decorative gradients or external font requests", () => {
    const css = readFileSync(resolve(import.meta.dirname, "../src/index.css"), "utf8");
    expect(css).not.toMatch(/(?:radial|conic|linear)-gradient\(/);
    expect(css).not.toContain("fonts.googleapis.com");
    expect(css).not.toContain("border-radius: 30px");
  });
});
