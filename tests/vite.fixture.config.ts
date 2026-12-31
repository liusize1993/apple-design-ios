// 备注: 测试夹具构建配置（非库构建）
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";
export default defineConfig({
  root: resolve(__dirname),
  plugins: [react()],
  build: {
    outDir: resolve(__dirname, ".fixture-dist"),
    emptyOutDir: true,
    rollupOptions: { input: resolve(__dirname, "fixture.html") },
  },
});
