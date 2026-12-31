---
title: SegmentedControl 分段选择器
group:
  title: 导航
  order: 3
---

# SegmentedControl 分段选择器

在几个互斥选项之间切换。

## 何时使用

在几个互斥选项之间切换。

## 示例

### 基本用法

```tsx
import { SegmentedControl } from "@liusize1993/apple-design-ios";

export default () => (
  <SegmentedControl options={[{ label: "Label" }, { label: "Label" }]} />
);
```

## 属性

### SegmentedControlProps

| 属性 | 必填 | 类型 |
|---|---|---|
| options | 是 | `Segment[]` |
| value | 否 | `number` |
| defaultValue | 否 | `number` |
| onChange | 否 | `(index: number) => void` |
| size | 否 | `"large" \| "small"` |
| disabled | 否 | `boolean` |
| className | 否 | `string` |
| style | 否 | `CSSProperties` |

## CSS 变量

| 变量 | 默认值 |
|---|---|
| `--ad-font` | `-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "MiSans", "PingFang SC", "Helvetica Neue", Arial, sans-serif` |
| `--ad-label` | `var(--ad-swatch-labels-1-primary-vibrant)` |
| `--ad-mac-font-size` | `13px` |
| `--ad-mac-height` | `24px` |
| `--ad-mac-radius` | `6px` |
| `--ad-mac-segmented-fill` | `rgb(0 0 0 / 0.02)` |
| `--ad-mac-segmented-height-large` | `28px` |
| `--ad-mac-segmented-margins` | `10px` |
| `--ad-radius-capsule` | `1000px` |
| `--ad-tertiary-fill` | `var(--ad-swatch-fills-3-tertiary-vibrant)` |
| `--ad-tint` | `var(--ad-blue)` |
