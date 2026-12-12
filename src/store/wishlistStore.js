import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Wishlist store — persisted in localStorage.
 * Works for both guests and logged-in users (guest wishlist is preserved on login).
 */
export const useWishlistStore = create(
  persist(
    (set, get) => ({
      ids: [], // array of product IDs

      toggle: (productId) => {
        const { ids } = get();
        if (ids.includes(productId)) {
          set({ ids: ids.filter((id) => id !== productId) });
        } else {
          set({ ids: [...ids, productId] });
        }
      },

      isWishlisted: (productId) => get().ids.includes(productId),

      remove: (productId) =>
        set((s) => ({ ids: s.ids.filter((id) => id !== productId) }),),

      clear: () => set({ ids: [] }),
    }),
    { name: 'velora-wishlist' },
  ),
);

