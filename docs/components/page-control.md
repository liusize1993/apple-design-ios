---
title: PageControl 页面指示器
group:
  title: 导航
  order: 3
---

# PageControl 页面指示器

小圆点指示当前页位置。

## 何时使用

小圆点指示当前页位置。

## 示例

### 基本用法

```tsx
import { PageControl } from "@liusize1993/apple-design-ios";

export default () => (
  <PageControl count={5} value={0} background />
);
```

## 属性

### PageControlProps

| 属性 | 必填 | 类型 |
|---|---|---|
| count | 是 | `number` |
| value | 是 | `number` |
| onChange | 否 | `(index: number) => void` |
| tint | 否 | `string` |
| background | 否 | `boolean` |
| className | 否 | `string` |
| style | 否 | `CSSProperties` |

## CSS 变量

| 变量 | 默认值 |
|---|---|
| `--ad-label` | `var(--ad-swatch-labels-1-primary-vibrant)` |
| `--ad-page-control-tint` | `组件内定义` |
| `--ad-tertiary-label` | `var(--ad-swatch-labels-3-tertiary-vibrant)` |
