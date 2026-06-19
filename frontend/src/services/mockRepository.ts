import { adminReviews, hospitals, inventory, medications, posts, products, sellerOrders } from "./mockData";
import type {
  CareMember,
  CommunityPost,
  Hospital,
  Meal,
  Medication,
  Order,
  Vaccine,
  AdminReview,
  InventoryItem,
  SellerOrder,
} from "../types";

const clone = <T>(value: T): T => structuredClone(value);
const read = <T>(key: string, fallback: T): T => {
  const raw = localStorage.getItem(`medsync:${key}`);
  return raw ? (JSON.parse(raw) as T) : clone(fallback);
};
const write = <T>(key: string, value: T): T => {
  localStorage.setItem(`medsync:${key}`, JSON.stringify(value));
  return clone(value);
};

const defaultMeals: Meal[] = [
  {
    id: "meal-1",
    name: "Oats, banana & almonds",
    mealType: "Breakfast",
    calories: 380,
    protein: 12,
    carbs: 54,
    fat: 13,
    date: "2026-09-13",
  },
  {
    id: "meal-2",
    name: "Rajma, brown rice & salad",
    mealType: "Lunch",
    calories: 520,
    protein: 22,
    carbs: 73,
    fat: 14,
    date: "2026-09-13",
  },
  {
    id: "meal-3",
    name: "Masala chai",
    mealType: "Snack",
    calories: 110,
    protein: 3,
    carbs: 18,
    fat: 3,
    date: "2026-09-13",
  },
];
const defaultVaccines: Vaccine[] = [
  {
    id: "vac-1",
    name: "COVID-19 booster",
    date: "14 March 2026",
    status: "completed",
    notes: "Completed at Sahyadri Hospital",
  },
  {
    id: "vac-2",
    name: "Tetanus, diphtheria & pertussis",
    date: "08 January 2025",
    status: "completed",
    notes: "Routine booster",
  },
  {
    id: "vac-3",
    name: "Influenza vaccine",
    date: "24 September 2026",
    status: "due",
    notes: "Recommended annually",
  },
];
const defaultMembers: CareMember[] = [
  {
    id: "member-1",
    name: "Priya Morgan",
    relationship: "Sister",
    status: "active",
    permissions: {
      medications: true,
      appointments: true,
      emergency: true,
      nutrition: false,
    },
  },
];
export const repository = {
  medications: {
    list: async () => read("medications", medications),
    save: (value: Medication[]) => write("medications", value),
  },
  products: { list: async () => clone(products) },
  posts: {
    list: async () => read("posts", posts),
    save: (value: CommunityPost[]) => write("posts", value),
  },
  hospitals: {
    list: async () => read("hospitals", hospitals),
    save: (value: Hospital[]) => write("hospitals", value),
  },
  vaccines: {
    list: async () => read("vaccines", defaultVaccines),
    save: (value: Vaccine[]) => write("vaccines", value),
  },
  meals: {
    list: async () => read("meals", defaultMeals),
    save: (value: Meal[]) => write("meals", value),
  },
  cart: {
    list: async () =>
      read("cart", [] as { productId: string; quantity: number }[]),
    save: (value: { productId: string; quantity: number }[]) =>
      write("cart", value),
  },
  orders: {
    list: async () => read("orders", [] as Order[]),
    save: (value: Order[]) => write("orders", value),
  },
  members: {
    list: async () => read("members", defaultMembers),
    save: (value: CareMember[]) => write("members", value),
  },
  sellerOrders: {
    list: async () => read("seller-orders", sellerOrders),
    save: (value: SellerOrder[]) => write("seller-orders", value),
  },
  inventory: {
    list: async () => read("inventory", inventory),
    save: (value: InventoryItem[]) => write("inventory", value),
  },
  adminReviews: {
    list: async () => read("admin-reviews", adminReviews),
    save: (value: AdminReview[]) => write("admin-reviews", value),
  },
};
