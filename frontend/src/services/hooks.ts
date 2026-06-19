import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { communityService } from "./communityService";
import { careCircleService } from "./careCircleService";
import { hospitalService } from "./hospitalService";
import { marketplaceService } from "./marketplaceService";
import { medicationService } from "./medicationService";
import { nutritionService } from "./nutritionService";
import { sellerService } from "./sellerService";
import { adminService } from "./adminService";
import type { CommunityPost, Meal, ReminderStatus } from "../types";
export const useMedications = () =>
  useQuery({ queryKey: ["medications"], queryFn: medicationService.list });
export const useUpdateMedication = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: ReminderStatus }) =>
      medicationService.updateStatus(id, status),
    onSuccess: (data) => client.setQueryData(["medications"], data),
  });
};
export const useAddMedication = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: medicationService.add,
    onSuccess: (data) => client.setQueryData(["medications"], data),
  });
};
export const useEditMedication = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: medicationService.update,
    onSuccess: (data) => client.setQueryData(["medications"], data),
  });
};
export const useRemoveMedication = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: medicationService.remove,
    onSuccess: (data) => client.setQueryData(["medications"], data),
  });
};
export const useProducts = () =>
  useQuery({ queryKey: ["products"], queryFn: marketplaceService.products });
export const useCart = () =>
  useQuery({ queryKey: ["cart"], queryFn: marketplaceService.cart });
export const useAddToCart = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: marketplaceService.addToCart,
    onSuccess: () => client.invalidateQueries({ queryKey: ["cart"] }),
  });
};
export const useSetCartQuantity = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      productId,
      quantity,
    }: {
      productId: string;
      quantity: number;
    }) => marketplaceService.setQuantity(productId, quantity),
    onSuccess: () => client.invalidateQueries({ queryKey: ["cart"] }),
  });
};
export const useOrders = () =>
  useQuery({ queryKey: ["orders"], queryFn: marketplaceService.orders });
export const usePlaceOrder = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      items,
      total,
    }: {
      items: import("../types").CartItem[];
      total: number;
    }) => marketplaceService.placeOrder(items, total),
    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["orders"] });
      client.invalidateQueries({ queryKey: ["cart"] });
    },
  });
};
export const useMeals = () =>
  useQuery({ queryKey: ["meals"], queryFn: nutritionService.list });
export const useAddMeal = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (meal: Meal) => nutritionService.add(meal),
    onSuccess: (data) => client.setQueryData(["meals"], data),
  });
};
export const usePosts = () =>
  useQuery({ queryKey: ["posts"], queryFn: communityService.list });
export const useCreatePost = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (post: CommunityPost) => communityService.create(post),
    onSuccess: (data) => client.setQueryData(["posts"], data),
  });
};
export const useToggleLike = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: communityService.toggleLike,
    onSuccess: (data) => client.setQueryData(["posts"], data),
  });
};
export const useAddComment = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: communityService.addComment,
    onSuccess: (data) => client.setQueryData(["posts"], data),
  });
};
export const useHospitals = () =>
  useQuery({ queryKey: ["hospitals"], queryFn: hospitalService.list });
export const useToggleHospitalSaved = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: hospitalService.toggleSaved,
    onSuccess: (data) => client.setQueryData(["hospitals"], data),
  });
};
export const useCareMembers = () =>
  useQuery({ queryKey: ["care-members"], queryFn: careCircleService.list });
export const useInviteCareMember = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: careCircleService.invite,
    onSuccess: (data) => client.setQueryData(["care-members"], data),
  });
};
export const useUpdateCareMember = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: careCircleService.update,
    onSuccess: (data) => client.setQueryData(["care-members"], data),
  });
};
export const useRemoveCareMember = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: careCircleService.remove,
    onSuccess: (data) => client.setQueryData(["care-members"], data),
  });
};
export const useSellerOrders = () => useQuery({ queryKey: ["seller-orders"], queryFn: sellerService.orders });
export const useSellerInventory = () => useQuery({ queryKey: ["seller-inventory"], queryFn: sellerService.inventory });
export const useUpdateSellerOrder = () => { const client = useQueryClient(); return useMutation({ mutationFn: ({ id, status }: { id: string; status: import("../types").SellerOrderStatus }) => sellerService.updateOrderStatus(id, status), onSuccess: data => client.setQueryData(["seller-orders"], data) }) };
export const useUpdateInventory = () => { const client = useQueryClient(); return useMutation({ mutationFn: ({ id, quantity }: { id: string; quantity: number }) => sellerService.updateInventory(id, quantity), onSuccess: data => client.setQueryData(["seller-inventory"], data) }) };
export const useAdminReviews = () => useQuery({ queryKey: ["admin-reviews"], queryFn: adminService.reviews });
export const useUpdateAdminReview = () => { const client = useQueryClient(); return useMutation({ mutationFn: ({ id, status }: { id: string; status: import("../types").AdminReview["status"] }) => adminService.updateReview(id, status), onSuccess: data => client.setQueryData(["admin-reviews"], data) }) };
