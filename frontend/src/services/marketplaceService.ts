import { repository } from "./mockRepository";
import type { CartItem, Order } from "../types";
export const marketplaceService = {
  products: repository.products.list,
  cart: async (): Promise<CartItem[]> => {
    const refs = await repository.cart.list();
    const products = await repository.products.list();
    return refs.flatMap((ref) => {
      const product = products.find((item) => item.id === ref.productId);
      return product ? [{ product, quantity: ref.quantity }] : [];
    });
  },
  addToCart: async (productId: string) => {
    const refs = await repository.cart.list();
    const existing = refs.find((item) => item.productId === productId);
    return repository.cart.save(
      existing
        ? refs.map((item) =>
            item.productId === productId
              ? { ...item, quantity: item.quantity + 1 }
              : item,
          )
        : [...refs, { productId, quantity: 1 }],
    );
  },
  setQuantity: async (productId: string, quantity: number) => {
    const refs = await repository.cart.list();
    return repository.cart.save(
      quantity > 0
        ? refs.map((item) =>
            item.productId === productId ? { ...item, quantity } : item,
          )
        : refs.filter((item) => item.productId !== productId),
    );
  },
  orders: repository.orders.list,
  placeOrder: async (items: CartItem[], total: number): Promise<Order> => {
    const order: Order = {
      id: `MS-${Date.now().toString().slice(-5)}`,
      items,
      total,
      status: "processing",
      createdAt: new Date().toISOString(),
    };
    const orders = await repository.orders.list();
    repository.orders.save([order, ...orders]);
    repository.cart.save([]);
    return order;
  },
};
