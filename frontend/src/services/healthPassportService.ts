import type { HealthPassport } from "../types";
const fallback: HealthPassport = {
  name: "Alex Morgan",
  bloodGroup: "O positive",
  allergies: ["Penicillin"],
  conditions: ["Type 2 diabetes"],
  medicines: ["Metformin 500 mg", "Amlodipine 5 mg", "Vitamin D3 60,000 IU"],
  emergencyContact: "Priya Morgan",
  emergencyPhone: "+91 98765 43210",
  temporaryShare: false,
};
export const healthPassportService = {
  get: async () => {
    const raw = localStorage.getItem("medsync:passport");
    return raw ? (JSON.parse(raw) as HealthPassport) : fallback;
  },
  save: (passport: HealthPassport) => {
    localStorage.setItem("medsync:passport", JSON.stringify(passport));
    return passport;
  },
};
