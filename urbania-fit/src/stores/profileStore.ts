import { create } from 'zustand';

import { getRepos } from '@/data/repositories';
import type { UserProfile } from '@/data/repositories/interfaces';

function emptyProfile(userId: string): UserProfile {
  return {
    userId,
    gender: null,
    age: null,
    weightKg: null,
    heightCm: null,
    goal: null,
    activityLevel: null,
    trainingTypeId: null,
    daysPerWeek: null,
    level: null,
    injuriesNotes: '',
    disclaimerAcceptedAt: null,
    avatarKey: null,
    setupCompletedAt: null,
    updatedAt: new Date().toISOString(),
  };
}

interface ProfileState {
  profile: UserProfile | null;
  equipment: string[];
  loading: boolean;
  load: (userId: string) => Promise<void>;
  /** Actualiza y persiste de inmediato (cada paso del wizard sobrevive si se cierra la app a mitad de camino). */
  update: (userId: string, patch: Partial<UserProfile>) => Promise<void>;
  setEquipment: (userId: string, equipmentTypeIds: string[]) => Promise<void>;
  reset: () => void;
}

export const useProfileStore = create<ProfileState>((set, get) => ({
  profile: null,
  equipment: [],
  loading: false,

  async load(userId) {
    set({ loading: true });
    const repos = getRepos();
    const [profile, equipment] = await Promise.all([repos.user.getProfile(userId), repos.user.getEquipment(userId)]);
    set({ profile: profile ?? emptyProfile(userId), equipment, loading: false });
  },

  async update(userId, patch) {
    const repos = getRepos();
    const current = get().profile ?? emptyProfile(userId);
    const updated: UserProfile = { ...current, ...patch, userId, updatedAt: new Date().toISOString() };
    await repos.user.upsertProfile(updated);
    set({ profile: updated });
  },

  async setEquipment(userId, equipmentTypeIds) {
    const repos = getRepos();
    await repos.user.setEquipment(userId, equipmentTypeIds);
    set({ equipment: equipmentTypeIds });
  },

  reset() {
    set({ profile: null, equipment: [], loading: false });
  },
}));
