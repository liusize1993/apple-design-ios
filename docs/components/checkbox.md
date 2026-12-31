---
title: Checkbox 复选框
group:
  title: 数据录入
  order: 4
---

# Checkbox 复选框

iOS 打勾圈样式的多选框。

## 何时使用

iOS 打勾圈样式的多选框。

## 示例

### 基本用法

```tsx
import { Checkbox } from "@liusize1993/apple-design-ios";

export default () => (
  <Checkbox defaultChecked>Label</Checkbox>
);
```

## 属性

### CheckboxProps

| 属性 | 必填 | 类型 |
|---|---|---|
| checked | 否 | `boolean` |
| defaultChecked | 否 | `boolean` |
| onChange | 否 | `(checked: boolean) => void` |
| disabled | 否 | `boolean` |
| children | 否 | `ReactNode` |
| className | 否 | `string` |
| style | 否 | `CSSProperties` |

## CSS 变量

| 变量 | 默认值 |
|---|---|
| `--ad-blue` | `var(--ad-swatch-system-colors-8-blue)` |
| `--ad-label` | `var(--ad-swatch-labels-1-primary-vibrant)` |
| `--ad-separator` | `var(--ad-swatch-separators-non-opaque)` |
