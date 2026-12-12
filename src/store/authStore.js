import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Demo Authentication Store
 * ─────────────────────────────────────────────────────────────────────────────
 * ⚠  DEMO ONLY — This is a client-side mock. Passwords are NOT hashed and
 *    this is NOT a secure system. In production, all authentication must be
 *    handled by a trusted backend with proper hashing and session management.
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * Demo account: demo@velora.com / Demo@1234
 */

const DEMO_ACCOUNTS_KEY = 'velora-accounts';

const loadAccounts = () => {
  try {
    return JSON.parse(localStorage.getItem(DEMO_ACCOUNTS_KEY)) || {};
  } catch {
    return {};
  }
};

const saveAccounts = (accounts) => {
  localStorage.setItem(DEMO_ACCOUNTS_KEY, JSON.stringify(accounts));
};

// Seed one demo account
const seedDemo = () => {
  const accounts = loadAccounts();
  if (!accounts['demo@velora.com']) {
    accounts['demo@velora.com'] = {
      id: 'demo-user-001',
      email: 'demo@velora.com',
      password: 'Demo@1234', // plaintext for demo only
      name: 'Demo User',
      phone: '+91 98765 43210',
      createdAt: new Date().toISOString(),
      addresses: [
        {
          id: 'addr-001',
          fullName: 'Demo User',
          phone: '+91 98765 43210',
          address: '42 Fashion Street, Bandra West',
          city: 'Mumbai',
          state: 'Maharashtra',
          postalCode: '400050',
          country: 'India',
          isDefault: true,
        },
      ],
      orders: [],
    };
    saveAccounts(accounts);
  }
};
seedDemo();

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null, // { id, email, name, phone, createdAt }
      isAuthenticated: false,

      login: (email, password) => {
        const accounts = loadAccounts();
        const account = accounts[email.toLowerCase()];
        if (!account) return { success: false, error: 'No account found with this email.' };
        if (account.password !== password) return { success: false, error: 'Incorrect password.' };
        const { password: _p, ...user } = account;
        set({ user, isAuthenticated: true });
        return { success: true };
      },

      register: (name, email, password) => {
        const accounts = loadAccounts();
        if (accounts[email.toLowerCase()]) {
          return { success: false, error: 'An account with this email already exists.' };
        }
        const newUser = {
          id: 'user-' + Date.now(),
          email: email.toLowerCase(),
          password, // plaintext for demo only
          name,
          phone: '',
          createdAt: new Date().toISOString(),
          addresses: [],
          orders: [],
        };
        accounts[email.toLowerCase()] = newUser;
        saveAccounts(accounts);
        const { password: _p, ...user } = newUser;
        set({ user, isAuthenticated: true });
        return { success: true };
      },

      logout: () => set({ user: null, isAuthenticated: false }),

      updateProfile: (updates) => {
        const { user } = get();
        if (!user) return;
        const accounts = loadAccounts();
        if (!accounts[user.email]) return;
        accounts[user.email] = { ...accounts[user.email], ...updates };
        saveAccounts(accounts);
        set({ user: { ...user, ...updates } });
      },

      // Returns full account data (including addresses & orders) for logged-in user
      getFullAccount: () => {
        const { user } = get();
        if (!user) return null;
        const accounts = loadAccounts();
        return accounts[user.email] || null;
      },

      addAddress: (address) => {
        const { user } = get();
        if (!user) return;
        const accounts = loadAccounts();
        const account = accounts[user.email];
        if (!account) return;
        const newAddr = { ...address, id: 'addr-' + Date.now() };
        if (newAddr.isDefault) {
          account.addresses = account.addresses.map((a) => ({ ...a, isDefault: false }));
        }
        account.addresses = [...account.addresses, newAddr];
        saveAccounts(accounts);
        set({ user: { ...user } }); // trigger re-render
      },

      updateAddress: (id, updates) => {
        const { user } = get();
        if (!user) return;
        const accounts = loadAccounts();
        const account = accounts[user.email];
        if (!account) return;
        if (updates.isDefault) {
          account.addresses = account.addresses.map((a) => ({ ...a, isDefault: false }));
        }
        account.addresses = account.addresses.map((a) => (a.id === id ? { ...a, ...updates } : a));
        saveAccounts(accounts);
        set({ user: { ...user } });
      },

      deleteAddress: (id) => {
        const { user } = get();
        if (!user) return;
        const accounts = loadAccounts();
        const account = accounts[user.email];
        if (!account) return;
        account.addresses = account.addresses.filter((a) => a.id !== id);
        saveAccounts(accounts);
        set({ user: { ...user } });
      },

      saveOrder: (order) => {
        const { user } = get();
        if (!user) return;
        const accounts = loadAccounts();
        const account = accounts[user.email];
        if (!account) return;
        account.orders = [order, ...(account.orders || [])];
        saveAccounts(accounts);
        set({ user: { ...user } });
      },

      getOrders: () => {
        const account = get().getFullAccount();
        return account?.orders || [];
      },

      getOrder: (orderId) => {
        const orders = get().getOrders();
        return orders.find((o) => o.id === orderId) || null;
      },
    }),
    {
      name: 'velora-auth',
      partialize: (s) => ({ user: s.user, isAuthenticated: s.isAuthenticated }),
    },
  ),
);

