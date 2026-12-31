---
title: NavigationBar 导航栏
group:
  title: 导航
  order: 3
---

# NavigationBar 导航栏

顶部导航栏，支持大标题滚动折叠。

## 何时使用

顶部导航栏，支持大标题滚动折叠。

## 示例

### 大标题

```tsx
import { NavigationBar } from "@liusize1993/apple-design-ios";

export default () => (
  <NavigationBar title="Title" size="large" />
);
```

### 普通标题

```tsx
import { NavigationBar } from "@liusize1993/apple-design-ios";

export default () => (
  <NavigationBar title="Title" />
);
```

## 属性

### NavigationBarProps

| 属性 | 必填 | 类型 |
|---|---|---|
| title | 是 | `string` |
| variant | 否 | `"large" \| "inline"` |
| backLabel | 否 | `string` |
| onBack | 否 | `() => void` |
| actions | 否 | `NavigationBarAction[]` |
| trailing | 否 | `ReactNode` |
| background | 否 | `"transparent" \| "material"` |
| className | 否 | `string` |
| style | 否 | `CSSProperties` |

## CSS 变量

| 变量 | 默认值 |
|---|---|
| `--ad-font` | `-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "MiSans", "PingFang SC", "Helvetica Neue", Arial, sans-serif` |
| `--ad-label` | `var(--ad-swatch-labels-1-primary-vibrant)` |
| `--ad-liquid-glass-label-primary` | `#1a1a1a` |
| `--ad-navbar-collapse` | `组件内定义` |
| `--ad-navbar-collapse-distance` | `组件内定义` |
| `--ad-navbar-height` | `54px` |
| `--ad-navbar-title-collapsed-scale` | `组件内定义` |
| `--ad-radius-capsule` | `1000px` |
| `--ad-separator` | `var(--ad-swatch-separators-non-opaque)` |
| `--ad-text-headline` | `600 17px/22px var(--ad-font)` |
| `--ad-text-large-title` | `700 34px/41px var(--ad-font)` |
