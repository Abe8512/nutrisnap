import path from "path";
import react from "@vitejs/plugin-react-swc";
import { defineConfig } from "vitest/config";

export default defineConfig({
  server: { port: 8080 },
  plugins: [react()],
  resolve: {
    alias: {
      "@shared": path.resolve(__dirname, "./supabase/functions/_shared"),
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: { include: ["tests/**/*.test.ts"] },
});
