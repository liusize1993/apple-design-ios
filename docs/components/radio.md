---
title: Radio 单选框
group:
  title: 数据录入
  order: 4
---

# Radio 单选框

iOS 打勾圈样式的单选框。

## 何时使用

iOS 打勾圈样式的单选框。

## 示例

### 基本用法

```tsx
import { Radio } from "@apple-design/ios";

export default () => (
  <>
    <Radio name="radio-demo" value="a" defaultChecked>Label</Radio>
    <Radio name="radio-demo" value="b">Label</Radio>
  </>
);
```

## 属性

### RadioProps

| 属性 | 必填 | 类型 |
|---|---|---|
| value | 否 | `string` |
| checked | 否 | `boolean` |
| defaultChecked | 否 | `boolean` |
| onChange | 否 | `(value: string) => void` |
| name | 否 | `string` |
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
