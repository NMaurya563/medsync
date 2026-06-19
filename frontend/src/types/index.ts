export type SellerOrderStatus = 'Pending' | 'Packing' | 'Out for delivery' | 'Delivered' | 'Cancelled' | 'Awaiting prescription';
export interface SellerOrder { id: string; customer: string; items: string; total: number; status: SellerOrderStatus; }
export interface InventoryItem { id: string; name: string; quantity: number; unit: string; lowStockThreshold: number; }
export interface AdminReview { id: string; kind: 'prescription' | 'community'; title: string; detail: string; status: 'open' | 'approved' | 'rejected' | 'resolved'; }
export interface AdminStats { activeMembers: number; apiResponseMs: number; serviceAvailability: number }
export type UserRole = "patient" | "caregiver" | "seller" | "admin";
export type Theme = "light" | "dark" | "system";
export type ReminderStatus = "taken" | "skipped" | "snoozed" | "upcoming";

export interface Medication {
  id: string;
  name: string;
  dose: string;
  time: string;
  status: ReminderStatus;
  instruction: string;
}
export interface TimelineItem {
  id: string;
  time: string;
  title: string;
  detail: string;
  type: "medicine" | "meal" | "appointment" | "note";
  complete?: boolean;
}
export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  unit: string;
  prescription: boolean;
  rating: number;
  stock: string;
}
export interface CommunityPost {
  id: string;
  author: string;
  label: string;
  time: string;
  title: string;
  body: string;
  likes: number;
  comments: number;
  liked: boolean;
}
export interface Hospital {
  id: string;
  name: string;
  area: string;
  distance: string;
  specialties: string[];
  phone: string;
  open: string;
  saved: boolean;
}
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone: string;
}
export interface Vaccine {
  id: string;
  name: string;
  date: string;
  status: "completed" | "due" | "upcoming";
  notes: string;
}
export interface CartItem {
  product: Product;
  quantity: number;
}
export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  status: "processing" | "packing" | "out-for-delivery" | "delivered";
  createdAt: string;
}
export interface Meal {
  id: string;
  name: string;
  mealType: "Breakfast" | "Lunch" | "Dinner" | "Snack";
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  date: string;
}
export interface CareMember {
  id: string;
  name: string;
  relationship: string;
  status: "active" | "pending";
  permissions: {
    medications: boolean;
    appointments: boolean;
    emergency: boolean;
    nutrition: boolean;
  };
}
export interface HealthPassport {
  name: string;
  bloodGroup: string;
  allergies: string[];
  conditions: string[];
  medicines: string[];
  emergencyContact: string;
  emergencyPhone: string;
  temporaryShare: boolean;
  shareExpiresAt?: string;
}
export interface NotificationPreferences {
  medication: boolean;
  careCircle: boolean;
  orders: boolean;
}
export interface ChatMessage {
  id: string;
  role: "user" | "bot";
  text: string;
  createdAt: string;
}
