import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" so dist/ works from any path (Netlify Drop, a USB stick, a private preview link).
export default defineConfig({ plugins: [react()], base: "./", build: { chunkSizeWarningLimit: 1000 }, server: { port: 5191 } });
