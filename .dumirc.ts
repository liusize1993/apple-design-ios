import { defineConfig } from "dumi";
import path from "node:path";
export default defineConfig({
  base: "/apple-design-ios/",
  publicPath: "/apple-design-ios/",
  themeConfig: { name: "Apple Design iOS", footer: "Apple Design iOS 27.0.0" },
  alias: { "@liusize1993/apple-design-ios": path.join(__dirname, "src/index.ts") },
});
