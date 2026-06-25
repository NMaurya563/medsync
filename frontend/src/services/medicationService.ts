import { repository } from "./mockRepository";
import type { Medication, ReminderStatus } from "../types";
export const medicationService = {
  list: repository.medications.list,
  save: repository.medications.save,
  updateStatus: async (id: string, status: ReminderStatus) => {
    const items = await repository.medications.list();
    return repository.medications.save(
      items.map((item) => (item.id === id ? { ...item, status } : item)),
    );
  },
  add: async (medication: Medication) => {
    const items = await repository.medications.list();
    return repository.medications.save([...items, medication]);
  },
  update: async (medication: Medication) => {
    const items = await repository.medications.list();
    return repository.medications.save(
      items.map((item) => (item.id === medication.id ? medication : item)),
    );
  },
  remove: async (id: string) => {
    const items = await repository.medications.list();
    return repository.medications.save(items.filter((item) => item.id !== id));
  },
};
