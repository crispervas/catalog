import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// During development, proxy /api to the local API server so the browser can use
// same-origin requests (matching the production setup behind nginx).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: process.env.VITE_API_TARGET || "http://localhost:4000",
        changeOrigin: true,
      },
    },
  },
});
