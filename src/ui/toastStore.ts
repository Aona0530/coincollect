import { create } from 'zustand';

export interface Toast {
  id: number;
  text: string;
  color: string;
}

interface ToastState {
  toasts: Toast[];
  push: (text: string, color?: string) => void;
}

let seq = 1;

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  push: (text, color = '#fca5a5') => {
    const id = seq++;
    set((s) => ({ toasts: [...s.toasts, { id, text, color }] }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, 1100);
  },
}));
