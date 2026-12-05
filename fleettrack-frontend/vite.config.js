import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Port 5173 is the origin both backends allow in CORS, so do not let Vite pick another port.
export default defineConfig({
  plugins: [react()],
  server: { port: 5173, strictPort: true },
});
