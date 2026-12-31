# Apple Design iOS

iOS / iPadOS 27 移动端组件库（React 19），2026-12-31 自
`@liusize1993/apple-design` 27.0.19 拆分。手机端只用这个库，
PC 端用 `@liusize1993/apple-design-macos`，两个库独立版本、独立发布。

## 安装与使用

```bash
npm install @liusize1993/apple-design-ios
```

```tsx
import { Button, List, ListRow, TabBar } from "@liusize1993/apple-design-ios";
import "@liusize1993/apple-design-ios/style.css";
```

字体栈命名 MiSans，但组件库不 `@import` 在线字体（CDN 不可达会白屏）；
无 SF/PingFang 的设备需要 MiSans 时，宿主页面自己在 `<head>` 声明字体
`<link>`（如小米官方 CDN 的 MiSans CSS），组件会自动用上。

## 弹窗：默认函数式调用

弹窗不用预先埋进页面、不用在根部套 Provider，点击的地方直接调用，
样式走 CSS `:root` 变量，在哪儿调用都不会丢：

```tsx
import { showAlert, showActionSheet, showSheet, notify, showMenu, showPopover, showActivityView } from "@liusize1993/apple-design-ios";

const action = await showAlert({
  title: "Title",
  message: "Message",
  actions: [{ label: "Cancel", role: "cancel" }, { label: "Label", preferred: true }],
});
// action 为选中的按钮，遮罩 / Esc 关闭为 null；Promise 带 close() 可主动关

const sheet = showSheet({ title: "Title", children: <p>Message</p> });
sheet.close(); // 或 await sheet.closed
notify({ title: "Title", message: "Message" });
const item = await showMenu({ anchor: buttonEl, items: [{ label: "Label" }] });
```

`showAlert` / `showActionSheet` / `showMenu` 返回带 `close()` 的
Promise；`showSheet` / `showActivityView` / `showPopover` / `notify`
返回 `{ close(), closed }` 句柄。可叠放，Esc / 遮罩只关最上面一个；
深色 `data-ad-appearance="dark"` 设在 `<html>` 或任意外层元素都会跟随。
组件式写法（`<Alert open onClose />` 等）仍然可用，作为备选。

## 组件（28 个）

移动端专有：TabBar、NavigationBar、ActionSheet、FaceID、
PageControl、ActivityView、ProductBezel。
通用：Alert、Button、ColorPicker、DateTimePicker、EmptyState、Layout、
List、Menu、Notification、Picker、Popover、ProgressIndicator、
SearchField、SegmentedControl、Sheet、Slider、Stepper、TextField、
Toggle、Toolbar。另含数据层 `useResource` / `mutateResource`。

量值按 iOS 27 设计图：正文 17px、分组灰底白卡、Sheet 白底、
破坏性操作红色文字。原库未删，旧项目可继续用原包。

## 开发

```bash
npm install
npm run typecheck
npm run build:lib
```

## 测试

```bash
npm test            # 标准 test 文件（Vitest + jsdom）：每组件 src/components/__tests__/*.test.tsx + 双库契约 contract/contract.test.ts
npm run test:overlay  # 真浏览器运行时验收（浮层/手势，jsdom 测不了的部分）
npm run tokens:check
npm run check:bundle
```

test 文件只测逻辑与 API 一致性（渲染、variant/状态、回调、受控/非受控、弹窗 {action, reason}）；
像素量值与手势不在 jsdom 覆盖内，仍靠截图与真浏览器验收。
