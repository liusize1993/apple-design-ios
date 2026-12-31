import { defineConfig } from "dumi";
import path from "node:path";
export default defineConfig({
  base: "/apple-design-ios/",
  publicPath: "/apple-design-ios/",
  // dumi-theme-mobile (devDependency) is auto-loaded by dumi as the
  // installed `dumi-theme-*` package: demos render inside a phone
  // simulator frame (iframe) on desktop. deviceWidth sets that frame's
  // width in px (393 = current iPhone logical width).
  themeConfig: {
    name: "Apple Design iOS",
    footer: "Apple Design iOS 27.0.0",
    deviceWidth: 393,
  },
  alias: { "@liusize1993/apple-design-ios": path.join(__dirname, "src/index.ts") },
});
