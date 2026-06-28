import React from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { useGameStore } from './store/gameStore';
import { world } from './engine/world';

// 開発時のデバッグ用にストアとワールドを露出
if (import.meta.env.DEV) {
  (window as unknown as Record<string, unknown>).__game = { store: useGameStore, world };
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
