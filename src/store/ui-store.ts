"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { AppScreen } from "@/lib/types";

interface UiState {
  activeScreen: AppScreen;
  selectedDrId: string | null;
  selectedDate: string;
  selectedSceneId: string | null;
  sessionPin: string | null;
  setActiveScreen: (screen: AppScreen) => void;
  setSelectedDrId: (drId: string | null) => void;
  setSelectedDate: (date: string) => void;
  setSelectedSceneId: (sceneId: string | null) => void;
  unlockApp: (pin: string) => void;
  lockApp: () => void;
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      activeScreen: "home",
      selectedDrId: null,
      selectedDate: new Date().toISOString().slice(0, 10),
      selectedSceneId: null,
      sessionPin: null,
      setActiveScreen: (screen) => set({ activeScreen: screen }),
      setSelectedDrId: (drId) => set({ selectedDrId: drId }),
      setSelectedDate: (date) => set({ selectedDate: date }),
      setSelectedSceneId: (sceneId) => set({ selectedSceneId: sceneId }),
      unlockApp: (pin) => set({ sessionPin: pin }),
      lockApp: () => set({ sessionPin: null }),
    }),
    {
      name: "lifa-ui",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        activeScreen: state.activeScreen,
        selectedDrId: state.selectedDrId,
        selectedDate: state.selectedDate,
        selectedSceneId: state.selectedSceneId,
      }),
    },
  ),
);
