---
title: ProgressIndicator 进度指示器
group:
  title: 反馈
  order: 5
---

# ProgressIndicator 进度指示器

线性与环形进度。

## 何时使用

线性与环形进度。

## 示例

### 基本用法

```tsx
import { ProgressIndicator } from "@liusize1993/apple-design-ios";

export default () => (
  <div style={{ display: "grid", gap: 16 }}><ProgressIndicator variant="linear" value={0.5} /><ProgressIndicator variant="circular" /></div>
);
```

## 属性

### ProgressIndicatorProps

| 属性 | 必填 | 类型 |
|---|---|---|
| variant | 是 | `"linear" \| "circular"` |
| value | 否 | `number` |
| size | 否 | `ProgressIndicatorSize` |
| tint | 否 | `string` |
| label | 否 | `string` |
| className | 否 | `string` |
| style | 否 | `CSSProperties` |

## CSS 变量

| 变量 | 默认值 |
|---|---|
| `--ad-mac-progress-border` | `rgb(0 0 0 / 0.07)` |
| `--ad-mac-progress-height` | `10px` |
| `--ad-progress-tint` | `组件内定义` |
| `--ad-radius-capsule` | `1000px` |
| `--ad-secondary-label` | `var(--ad-swatch-labels-2-secondary-vibrant)` |
| `--ad-tint` | `var(--ad-blue)` |
