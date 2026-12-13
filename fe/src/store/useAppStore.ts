import { create } from "zustand";

import type {
  FiscoFormState,
  FiscalReport,
  FiscalReportInput,
  PerformanceBonusReport,
} from "../types";

/* App State Interface
 * Defines the shape of the global state managed by the App Store
 */
interface AppState {
  results: {
    fiscal: FiscalReport | null;
    fiscalInput: FiscalReportInput | null;
    bonus: PerformanceBonusReport | null;
  }; // field to hold fiscal calculation results (kept in memory only)

  // Last submitted form values, used to pre-fill the form when the user comes
  // back to it (new report, browser back). Survives `resetResults`, kept in memory only.
  lastForm: FiscoFormState | null;

  themeMode: "dark" | "light"; // current theme mode

  setResults: (data: AppState["results"]) => void; // action to set fiscal results

  setLastForm: (form: FiscoFormState) => void; // action to remember the submitted form

  resetResults: () => void; // action to reset fiscal results

  toggleTheme: () => void; // action to toggle theme mode
}

/* App Store Component
 * Manages global state for fiscal results and theme mode
 * Utilizes Zustand for state management
 */
export const useAppStore = create<AppState>((set) => ({
  results: {
    fiscal: null,
    fiscalInput: null,
    bonus: null,
  },

  lastForm: null,

  themeMode: "dark",

  setLastForm: (form) => set({ lastForm: form }),

  setResults: (data) => set({ results: data }),

  resetResults: () =>
    set({ results: { fiscal: null, fiscalInput: null, bonus: null } }),

  toggleTheme: () =>
    set((state) => ({
      themeMode: state.themeMode === "dark" ? "light" : "dark",
    })),
}));
