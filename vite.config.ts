import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// GitHub Pages：預設使用相對路徑 "./"，搭配 HashRouter，任何 Repository 名稱都能正常運作。
// 若想使用絕對路徑，可在建置時設定 BASE_PATH，例如 BASE_PATH=/python-code-lab/ npm run build
export default defineConfig({
  base: process.env.BASE_PATH || "./",
  plugins: [react(), tailwindcss()],
  worker: { format: "es" },
  build: {
    target: "es2020",
    chunkSizeWarningLimit: 1200,
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    testTimeout: 120000,
  },
} as any);
