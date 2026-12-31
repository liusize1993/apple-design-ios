import { defineConfig } from "dumi";
import path from "node:path";
// 备注: Dumi 自带主题（dumi-theme-mobile）原样使用，不写自定义样式/主题覆盖；
// 预览为普通容器，无手机框。deviceWidth 是右侧预览列宽度。
export default defineConfig({
  base: "/apple-design-ios/",
  publicPath: "/apple-design-ios/",
  themeConfig: {
    name: "Apple Design iOS",
    footer: "Apple Design iOS 27.0.0",
    deviceWidth: 393,
  },
  alias: { "@liusize1993/apple-design-ios": path.join(__dirname, "src/index.ts") },
});
