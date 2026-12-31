---
title: Menu 菜单
group:
  title: 导航
  order: 3
---

# Menu 菜单

长按或点击弹出的上下文菜单，函数式调用。

## 何时使用

长按或点击弹出的上下文菜单，函数式调用。

## 示例

### 函数式调用

```tsx
import { Button, Menu, showMenu } from "@liusize1993/apple-design-ios";

export default () => (
  <Button onClick={(e) => showMenu({ anchor: e.currentTarget, items: [{ label: "Label" }, { label: "Label" }] })}>Play</Button>
);
```

## 属性

### MenuProps

| 属性 | 必填 | 类型 |
|---|---|---|
| items | 是 | `MenuItem[]` |
| trigger | 否 | `ReactNode` |
| open | 否 | `boolean` |
| onClose | 否 | `() => void` |
| anchorRect | 否 | `MenuAnchorRect` |
| width | 否 | `number` |
| className | 否 | `string` |
| container | 否 | `HTMLElement \| null` |
| quickActions | 否 | `MenuQuickAction[]` |

## CSS 变量

| 变量 | 默认值 |
|---|---|
| `--ad-fill` | `var(--ad-swatch-fills-1-primary-vibrant)` |
| `--ad-font` | `-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "MiSans", "PingFang SC", "Helvetica Neue", Arial, sans-serif` |
| `--ad-label` | `var(--ad-swatch-labels-1-primary-vibrant)` |
| `--ad-overlay-z` | `组件内定义` |
| `--ad-red` | `var(--ad-swatch-system-colors-1-red)` |
| `--ad-vibrant-label-secondary` | `#999999` |
| `--ad-vibrant-label-tertiary` | `#bfbfbf` |
