import type {
  CommunityPost,
  Hospital,
  Medication,
  Product,
  TimelineItem,
} from "../types";

export const medications: Medication[] = [
  {
    id: "med-1",
    name: "Metformin",
    dose: "500 mg",
    time: "08:30",
    status: "taken",
    instruction: "After breakfast",
  },
  {
    id: "med-2",
    name: "Vitamin D3",
    dose: "60,000 IU",
    time: "13:00",
    status: "upcoming",
    instruction: "With lunch · Sunday",
  },
  {
    id: "med-3",
    name: "Amlodipine",
    dose: "5 mg",
    time: "20:30",
    status: "upcoming",
    instruction: "After dinner",
  },
];
export const timeline: TimelineItem[] = [
  {
    id: "t1",
    time: "08:30",
    title: "Metformin taken",
    detail: "500 mg · after breakfast",
    type: "medicine",
    complete: true,
  },
  {
    id: "t2",
    time: "09:15",
    title: "Breakfast logged",
    detail: "Oats, banana & almonds · 380 kcal",
    type: "meal",
    complete: true,
  },
  {
    id: "t3",
    time: "13:00",
    title: "Vitamin D3 reminder",
    detail: "60,000 IU · with lunch",
    type: "medicine",
  },
  {
    id: "t4",
    time: "18 Sep",
    title: "Dr. Mehta appointment",
    detail: "Routine diabetes review · 10:30 AM",
    type: "appointment",
  },
];
export const products: Product[] = [
  {
    id: "p1",
    name: "Metformin 500 mg",
    category: "Diabetes care",
    price: 84,
    unit: "strip of 10",
    prescription: true,
    rating: 4.8,
    stock: "In stock",
  },
  {
    id: "p2",
    name: "Cetirizine 10 mg",
    category: "Allergy relief",
    price: 32,
    unit: "strip of 10",
    prescription: false,
    rating: 4.7,
    stock: "In stock",
  },
  {
    id: "p3",
    name: "Vitamin D3 60,000 IU",
    category: "Vitamins",
    price: 119,
    unit: "strip of 4",
    prescription: false,
    rating: 4.9,
    stock: "In stock",
  },
  {
    id: "p4",
    name: "Telmisartan 40 mg",
    category: "Blood pressure",
    price: 92,
    unit: "strip of 10",
    prescription: true,
    rating: 4.6,
    stock: "Low stock",
  },
];
export const posts: CommunityPost[] = [
  {
    id: "post-1",
    author: "Riya S.",
    label: "Diabetes care · Pune",
    time: "12 min ago",
    title: "Small wins count",
    body: "Completed my first full week of logging meals. The timeline makes patterns much easier to notice.",
    likes: 38,
    comments: 8,
    liked: false,
  },
  {
    id: "post-2",
    author: "Anonymous member",
    label: "Caregiver support",
    time: "1 hr ago",
    title: "A gentle reminder",
    body: "If you are supporting someone, remember to leave space for their own choices too. It helps more than we realise.",
    likes: 64,
    comments: 14,
    liked: true,
  },
];
import type { AdminReview, AdminStats, InventoryItem, SellerOrder } from "../types";
export const hospitals: Hospital[] = [
  {
    id: "h1",
    name: "Sahyadri Super Speciality Hospital",
    area: "Deccan, Pune",
    distance: "2.4 km",
    specialties: ["Cardiology", "Diabetes care", "24/7 emergency"],
    phone: "+91 20 6721 1111",
    open: "Open 24 hours",
    saved: true,
  },
  {
    id: "h2",
    name: "Ruby Hall Clinic",
    area: "Sassoon Road, Pune",
    distance: "4.1 km",
    specialties: ["General medicine", "Women’s health", "Pharmacy"],
    phone: "+91 20 6645 5555",
    open: "Open 24 hours",
    saved: false,
  },
  {
    id: "h3",
    name: "Jehangir Hospital",
    area: "Sangamvadi, Pune",
    distance: "5.8 km",
    specialties: ["Orthopaedics", "Neurology", "Diagnostics"],
    phone: "+91 20 6681 9999",
    open: "Open until 11 PM",
    saved: false,
  },
];
export const sellerOrders: SellerOrder[] = [
  { id: 'MS-24091', customer: 'Alex Morgan', items: '2 items', total: 203, status: 'Out for delivery' },
  { id: 'MS-24090', customer: 'Riya S.', items: '4 items', total: 648, status: 'Packing' },
  { id: 'MS-24089', customer: 'Anonymous member', items: '1 item', total: 92, status: 'Awaiting prescription' },
  { id: 'MS-24088', customer: 'Kabir M.', items: '3 items', total: 1240, status: 'Delivered' },
];
export const inventory: InventoryItem[] = [
  { id: 'inv-1', name: 'Metformin 500 mg', quantity: 18, unit: 'strips', lowStockThreshold: 8 },
  { id: 'inv-2', name: 'Telmisartan 40 mg', quantity: 4, unit: 'strips', lowStockThreshold: 8 },
  { id: 'inv-3', name: 'Vitamin D3 60,000 IU', quantity: 32, unit: 'strips', lowStockThreshold: 8 },
];
export const adminReviews: AdminReview[] = [
  { id: 'review-1', kind: 'prescription', title: '18 prescriptions', detail: 'Awaiting pharmacy verification', status: 'open' },
  { id: 'review-2', kind: 'community', title: '3 reports', detail: 'Community moderation review', status: 'open' },
];
export const adminStats: AdminStats = { activeMembers: 12842, apiResponseMs: 142, serviceAvailability: 100 };
