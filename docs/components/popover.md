---
title: Popover 气泡卡片
group:
  title: 反馈
  order: 5
---

# Popover 气泡卡片

锚定元素旁的气泡，12 个箭头位。

## 何时使用

锚定元素旁的气泡，12 个箭头位。

## 示例

### 函数式调用

```tsx
import { Button, Popover, showPopover } from "@liusize1993/apple-design-ios";

export default () => (
  <Button onClick={(e) => showPopover({ anchor: e.currentTarget, content: <p>Label</p> })}>Play</Button>
);
```

## 属性

### PopoverProps

| 属性 | 必填 | 类型 |
|---|---|---|
| children | 否 | `ReactNode` |
| trigger | 否 | `ReactNode` |
| open | 否 | `boolean` |
| onClose | 否 | `() => void` |
| anchorRect | 否 | `PopoverAnchorRect` |
| width | 否 | `number` |
| variant | 否 | `PopoverVariant` |
| maskClosable | 否 | `boolean` |
| className | 否 | `string` |
| container | 否 | `HTMLElement \| null` |

## CSS 变量

| 变量 | 默认值 |
|---|---|
| `--ad-label` | `var(--ad-swatch-labels-1-primary-vibrant)` |
| `--ad-mac-popover-radius` | `20px` |
| `--ad-mac-shadow-menu` | `0 8px 48px rgb(0 0 0 / 0.25)` |
| `--ad-overlay-z` | `组件内定义` |
| `--ad-text-body` | `400 17px/22px var(--ad-font)` |
