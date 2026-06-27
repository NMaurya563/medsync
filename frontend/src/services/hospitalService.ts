import { repository } from "./mockRepository";
export const hospitalService = {
  list: repository.hospitals.list,
  toggleSaved: async (id: string) => {
    const hospitals = await repository.hospitals.list();
    return repository.hospitals.save(
      hospitals.map((hospital) =>
        hospital.id === id ? { ...hospital, saved: !hospital.saved } : hospital,
      ),
    );
  },
};
