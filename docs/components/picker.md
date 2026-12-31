---
title: Picker 选择器
group:
  title: 数据录入
  order: 4
---

# Picker 选择器

滚轮选择，Scroll Snap 吸附。

## 何时使用

滚轮选择，Scroll Snap 吸附。

## 示例

### 基本用法

```tsx
import { Picker } from "@apple-design/ios";

export default () => (
  <Picker options={[{ value: "a", label: "Label" }, { value: "b", label: "Label" }]} />
);
```

## 属性

### PickerProps

| 属性 | 必填 | 类型 |
|---|---|---|
| options | 是 | `PickerOption<T>[]` |
| value | 否 | `T` |
| defaultValue | 否 | `T` |
| onChange | 否 | `(value: T) => void` |
| visibleCount | 否 | `number` |
| rowHeight | 否 | `number` |
| disabled | 否 | `boolean` |
| className | 否 | `string` |

## CSS 变量

| 变量 | 默认值 |
|---|---|
| `--ad-font` | `-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "MiSans", "PingFang SC", "Helvetica Neue", Arial, sans-serif` |
| `--ad-label` | `var(--ad-swatch-labels-1-primary-vibrant)` |
| `--ad-picker-pad` | `组件内定义` |
| `--ad-picker-row-height` | `组件内定义` |
| `--ad-quaternary-fill` | `var(--ad-swatch-fills-4-quaternary)` |
| `--ad-secondary-label` | `var(--ad-swatch-labels-2-secondary-vibrant)` |
| `--ad-tertiary-label` | `var(--ad-swatch-labels-3-tertiary-vibrant)` |
