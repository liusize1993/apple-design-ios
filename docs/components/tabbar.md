---
title: Tabbar 标签栏
group:
  title: 导航
  order: 3
---

# Tabbar 标签栏

底部标签栏，玻璃胶囊选中态。

## 何时使用

底部标签栏，玻璃胶囊选中态。

## 示例

### 基本用法

```tsx
import { Tabbar } from "@apple-design/ios";

export default () => (
  <Tabbar defaultValue={0} tabs={[{ label: "Label" }, { label: "Label" }]} />
);
```

## 属性

### TabbarProps

| 属性 | 必填 | 类型 |
|---|---|---|
| tabs | 是 | `TabItem[]` |
| value | 否 | `number` |
| defaultValue | 否 | `number` |
| onChange | 否 | `(index: number) => void` |
| separateSearch | 否 | `boolean` |
| onSearch | 否 | `() => void` |
| searchSelected | 否 | `boolean` |
| minimized | 否 | `boolean` |
| className | 否 | `string` |
| style | 否 | `CSSProperties` |

## CSS 变量

| 变量 | 默认值 |
|---|---|
| `--ad-font` | `-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "MiSans", "PingFang SC", "Helvetica Neue", Arial, sans-serif` |
| `--ad-glass-regular-small` | `linear-gradient(rgb(248 248 248 / 0.58), rgb(248 248 248 / 0.58)), linear-gradient(#ffffff40, #ffffff40)` |
| `--ad-label` | `var(--ad-swatch-labels-1-primary-vibrant)` |
| `--ad-liquid-glass-label-primary` | `#1a1a1a` |
| `--ad-on-tint` | `#ffffff` |
| `--ad-radius-capsule` | `1000px` |
| `--ad-red` | `var(--ad-swatch-system-colors-1-red)` |
| `--ad-secondary-fill` | `var(--ad-swatch-fills-2-secondary-vibrant)` |
| `--ad-tabbar-height` | `62px` |
| `--ad-tint` | `var(--ad-blue)` |
