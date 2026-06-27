import { repository } from "./mockRepository";
import type { Meal } from "../types";
export const nutritionService = {
  list: repository.meals.list,
  add: async (meal: Meal) => {
    const meals = await repository.meals.list();
    return repository.meals.save([...meals, meal]);
  },
  remove: async (id: string) => {
    const meals = await repository.meals.list();
    return repository.meals.save(meals.filter((item) => item.id !== id));
  },
};
