import { create } from 'zustand';

type AppUser = {
  id: string;
  email: string | null;
  mode: 'local';
};

type AuthStore = {
  initialized: boolean;
  user: AppUser | null;
  initialize: () => Promise<void>;
  signIn: (_email: string, _password: string) => Promise<void>;
  signUp: (_email: string, _password: string) => Promise<{ emailConfirmationRequired: boolean }>;
  sendPasswordReset: (_email: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const LOCAL_USER: AppUser = {
  id: 'local-user',
  email: null,
  mode: 'local',
};

export const useAuthStore = create<AuthStore>((set, get) => ({
  initialized: false,
  user: null,
  initialize: async () => {
    if (get().initialized) {
      return;
    }

    set({
      initialized: true,
      user: LOCAL_USER,
    });
  },
  signIn: async () => {
    set({ user: LOCAL_USER, initialized: true });
  },
  signUp: async () => {
    set({ user: LOCAL_USER, initialized: true });
    return { emailConfirmationRequired: false };
  },
  sendPasswordReset: async () => {},
  signOut: async () => {},
}));
