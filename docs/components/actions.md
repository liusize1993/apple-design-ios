---
title: Actions 动作面板
group:
  title: 反馈
  order: 5
---

# Actions 动作面板

底部动作列表，函数式与组件式两种调法。

## 何时使用

底部动作列表，函数式与组件式两种调法。

## 示例

### 基本用法

```tsx
import { useState } from "react";
import { Button, Actions, showActions } from "@apple-design/ios";

export default () => {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
      {/* 函数式调用 */}
      <Button onClick={() => showActions({ actions: [{ label: "Label" }, { label: "Label", role: "destructive" }] })}>Play</Button>
      {/* 组件式调用 */}
      <Button onClick={() => setOpen(true)}>Play</Button>
      <Actions open={open} actions={[{ label: "Label" }, { label: "Label", role: "destructive" }]} onClose={() => setOpen(false)} />
    </div>
  );
};
```

## 两种调法

函数式是默认调法，组件式是同一组件的另一种调法，示例里放一起。
不用预先把组件埋进页面，不用在根部套 Provider，样式走 CSS `:root` 变量，在哪儿调用都不会丢；React 外面调用也可以。

- `showDialog` / `showActions` / `showMenu` 返回 Promise：选中 resolve 选中的项，遮罩 / Esc 关闭 resolve `null`；Promise 上带 `close()` 可主动关。
- `showSheet` / `showPopover` / `notify` / `toast` 返回 `{ close(), closed }` 句柄。
- 可以叠放：后弹的在上面，Esc 和遮罩只关最上面一个。
- 深色：`data-ad-appearance="dark"` 设在 `<html>` 或任意外层元素上，两种调法都自动跟随。

## 属性

### ActionsProps

| 属性 | 必填 | 类型 |
|---|---|---|
| open | 是 | `boolean` |
| title | 否 | `ReactNode` |
| message | 否 | `ReactNode` |
| actions | 是 | `ActionsAction[]` |
| onClose | 是 | `() => void` |
| maskClosable | 否 | `boolean` |
| className | 否 | `string` |
| container | 否 | `HTMLElement \| null` |

## CSS 变量

| 变量 | 默认值 |
|---|---|
| `--ad-fill` | `var(--ad-swatch-fills-1-primary-vibrant)` |
| `--ad-font` | `-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "MiSans", "PingFang SC", "Helvetica Neue", Arial, sans-serif` |
| `--ad-glass-large-blend` | `darken, lighten` |
| `--ad-glass-regular-large` | `linear-gradient(#bfbfbf1a, #bfbfbf1a), linear-gradient(#ffffffb2, #ffffffb2)` |
| `--ad-host-bottom-inset` | `组件内定义` |
| `--ad-host-top-inset` | `组件内定义` |
| `--ad-label` | `var(--ad-swatch-labels-1-primary-vibrant)` |
| `--ad-on-tint` | `#ffffff` |
| `--ad-overlay-z` | `组件内定义` |
| `--ad-radius-capsule` | `1000px` |
| `--ad-red` | `var(--ad-swatch-system-colors-1-red)` |
| `--ad-scrim` | `rgb(41 41 58 / 0.23)` |
| `--ad-tertiary-fill` | `var(--ad-swatch-fills-3-tertiary-vibrant)` |
| `--ad-tint` | `var(--ad-blue)` |
