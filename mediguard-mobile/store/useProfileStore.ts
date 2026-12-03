import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const PROFILE_STORAGE_KEY = '@mediguard_profile_v1';

interface PersistedProfile {
  name: string;
  location: string;
  hasAcceptedDisclaimer: boolean;
}

interface ProfileStoreState extends PersistedProfile {
  isHydrated: boolean;
  loadProfile: () => Promise<void>;
  updateProfile: (name: string, location: string) => Promise<void>;
  acceptDisclaimer: () => Promise<void>;
  resetProfile: () => Promise<void>;
}

const DEFAULT_PROFILE: PersistedProfile = {
  name: 'MediGuard User',
  location: 'Personal Health Vault',
  hasAcceptedDisclaimer: false,
};

async function saveToStorage(profile: PersistedProfile) {
  try {
    await AsyncStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch (err) {
    console.warn('[ProfileStore] Failed to persist profile:', err);
  }
}

export const useProfileStore = create<ProfileStoreState>((set, get) => ({
  ...DEFAULT_PROFILE,
  isHydrated: false,

  loadProfile: async () => {
    try {
      const raw = await AsyncStorage.getItem(PROFILE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedProfile>;
        set({
          name: parsed.name?.trim() || DEFAULT_PROFILE.name,
          location: parsed.location?.trim() || DEFAULT_PROFILE.location,
          hasAcceptedDisclaimer: Boolean(parsed.hasAcceptedDisclaimer),
          isHydrated: true,
        });
        return;
      }
    } catch (err) {
      console.warn('[ProfileStore] Failed to load profile:', err);
    }
    set({ isHydrated: true });
  },

  updateProfile: async (name: string, location: string) => {
    const next: PersistedProfile = {
      name: name.trim() || DEFAULT_PROFILE.name,
      location: location.trim() || DEFAULT_PROFILE.location,
      hasAcceptedDisclaimer: get().hasAcceptedDisclaimer,
    };
    set(next);
    await saveToStorage(next);
  },

  acceptDisclaimer: async () => {
    const next: PersistedProfile = {
      name: get().name,
      location: get().location,
      hasAcceptedDisclaimer: true,
    };
    set({ hasAcceptedDisclaimer: true });
    await saveToStorage(next);
  },

  resetProfile: async () => {
    set({ ...DEFAULT_PROFILE, isHydrated: true });
    try {
      await AsyncStorage.removeItem(PROFILE_STORAGE_KEY);
    } catch (err) {
      console.warn('[ProfileStore] Failed to reset profile:', err);
    }
  },
}));

useProfileStore.getState().loadProfile();
