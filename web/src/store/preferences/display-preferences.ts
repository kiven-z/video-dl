import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface DisplayPreferencesState {
  /** Grayscale mode */
  grey: boolean;
  /** Color-weak mode */
  weak: boolean;
  /** Set grayscale mode */
  setGrey: (value: boolean) => void;
  /** Set color-weak mode */
  setWeak: (value: boolean) => void;
  /** Apply grayscale / color-weak mode to the DOM */
  applyToDom: () => void;
}

/** Display preference (ui.display) */
export const useDisplayPreferencesStore = create<DisplayPreferencesState>()(
  persist(
    (set, get) => ({
      grey: false,
      weak: false,

      setGrey: (value) => {
        set({ grey: value });
        get().applyToDom();
      },

      setWeak: (value) => {
        set({ weak: value });
        get().applyToDom();
      },

      applyToDom: () => {
        const { grey, weak } = get();
        const html = document.documentElement;

        html.classList.toggle('html-grey', grey);
        html.classList.toggle('html-weakness', weak);
      },
    }),
    {
      name: 'ui.display',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ grey: state.grey, weak: state.weak }),
    }
  )
);
