---
title: TextField 文本输入框
group:
  title: 数据录入
  order: 4
---

# TextField 文本输入框

单行文本输入，键盘避让与清除按钮。

## 何时使用

单行文本输入，键盘避让与清除按钮。

## 示例

### 基本用法

```tsx
import { TextField } from "@liusize1993/apple-design-ios";

export default () => (
  <TextField placeholder="Label" />
);
```

## 属性

### TextFieldProps

| 属性 | 必填 | 类型 |
|---|---|---|
| variant | 否 | `TextFieldStyle` |
| label | 否 | `ReactNode` |
| placeholder | 否 | `string` |
| value | 否 | `string` |
| defaultValue | 否 | `string` |
| onChange | 否 | `(value: string) => void` |
| disabled | 否 | `boolean` |
| clearButton | 否 | `boolean` |
| leadingIcon | 否 | `ReactNode` |
| input | 否 | `TextFieldInput` |
| onSubmit | 否 | `(value: string) => void` |
| className | 否 | `string` |

## CSS 变量

| 变量 | 默认值 |
|---|---|
| `--ad-font` | `-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "MiSans", "PingFang SC", "Helvetica Neue", Arial, sans-serif` |
| `--ad-label` | `var(--ad-swatch-labels-1-primary-vibrant)` |
| `--ad-mac-field-inset` | `8px` |
| `--ad-mac-font-size` | `13px` |
| `--ad-mac-height` | `24px` |
| `--ad-mac-textfield-radius` | `6px` |
| `--ad-placeholder` | `var(--ad-swatch-labels-3-tertiary-vibrant)` |
| `--ad-row-height` | `52px` |
| `--ad-secondary-label` | `var(--ad-swatch-labels-2-secondary-vibrant)` |
| `--ad-tertiary-fill` | `var(--ad-swatch-fills-3-tertiary-vibrant)` |
| `--ad-tertiary-label` | `var(--ad-swatch-labels-3-tertiary-vibrant)` |
| `--ad-text-body` | `400 17px/22px var(--ad-font)` |
