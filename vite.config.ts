import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // GitHub Pages のプロジェクトページ配信パス（https://<user>.github.io/coincollect/）
  base: '/coincollect/',
  plugins: [react()],
  server: { host: true },
});
