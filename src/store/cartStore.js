import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Cart store — persisted in localStorage.
 * Items are keyed by `${productId}::${color}::${size}`.
 * Cart persists across login/logout transitions.
 */
export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product, color, size, quantity = 1) => {
        const key = `${product.id}::${color}::${size}`;
        const existing = get().items.find((i) => i.key === key);
        if (existing) {
          set((s) => ({
            items: s.items.map((i) =>
              i.key === key ? { ...i, quantity: i.quantity + quantity } : i,
            ),
          }));
        } else {
          set((s) => ({
            items: [
              ...s.items,
              {
                key,
                productId: product.id,
                slug: product.slug,
                name: product.name,
                price: product.price,
                image: product.images[0],
                color,
                size,
                quantity,
              },
            ],
          }));
        }
      },

      updateQty: (key, quantity) => {
        if (quantity < 1) return;
        set((s) => ({
          items: s.items.map((i) => (i.key === key ? { ...i, quantity } : i)),
        }));
      },

      removeItem: (key) =>
        set((s) => ({ items: s.items.filter((i) => i.key !== key) })),

      clearCart: () => set({ items: [] }),

      get totalItems() {
        return get().items.reduce((acc, i) => acc + i.quantity, 0);
      },

      get subtotal() {
        return get().items.reduce((acc, i) => acc + i.price * i.quantity, 0);
      },
    }),
    { name: 'velora-cart' },
  ),
);

