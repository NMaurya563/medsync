import { repository } from "./mockRepository";
import type { CareMember } from "../types";
export const careCircleService = {
  list: repository.members.list,
  invite: async (member: CareMember) => {
    const members = await repository.members.list();
    return repository.members.save([...members, member]);
  },
  update: async (member: CareMember) => {
    const members = await repository.members.list();
    return repository.members.save(
      members.map((item) => (item.id === member.id ? member : item)),
    );
  },
  remove: async (id: string) =>
    repository.members.save(
      (await repository.members.list()).filter((item) => item.id !== id),
    ),
};
