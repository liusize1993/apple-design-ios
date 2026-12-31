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

## 组件（28 个）

移动端专有：TabBar、NavigationBar、ActionSheet、Keyboard、FaceID、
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
