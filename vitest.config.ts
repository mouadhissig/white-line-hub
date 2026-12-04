import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": path.resolve(__dirname, "./src"), "npm:zod@3.23.8": path.resolve(__dirname, "./node_modules/zod") } },
  test: { environment: "jsdom", globals: true, include: ["src/**/*.{test,spec}.{ts,tsx}"], setupFiles: ["./src/test/setup.ts"] },
});
