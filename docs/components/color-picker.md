---
title: ColorPicker 颜色选择器
group:
  title: 数据录入
  order: 4
---

# ColorPicker 颜色选择器

色板、光谱与滑杆选色。

## 何时使用

色板、光谱与滑杆选色。

## 示例

### 基本用法

```tsx
import { ColorPicker } from "@liusize1993/apple-design-ios";

export default () => (
  <ColorPicker />
);
```

## 属性

### ColorPickerProps

| 属性 | 必填 | 类型 |
|---|---|---|
| value | 否 | `string` |
| defaultValue | 否 | `string` |
| onChange | 否 | `(color: string) => void` |
| opacity | 否 | `number` |
| defaultOpacity | 否 | `number` |
| onOpacityChange | 否 | `(opacity: number) => void` |
| variant | 否 | `"grid" \| "spectrum" \| "sliders"` |
| title | 否 | `string` |
| onClose | 否 | `() => void` |
| onEyedropper | 否 | `() => void` |
| className | 否 | `string` |
| style | 否 | `CSSProperties` |

## CSS 变量

| 变量 | 默认值 |
|---|---|
| `--ad-blue` | `var(--ad-swatch-system-colors-8-blue)` |
| `--ad-colorpicker-color` | `组件内定义` |
| `--ad-font` | `-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "MiSans", "PingFang SC", "Helvetica Neue", Arial, sans-serif` |
| `--ad-glass-shadow` | `0 8px 32px rgb(0 0 0 / 0.14), 0 1px 4px rgb(0 0 0 / 0.08)` |
| `--ad-gray2` | `var(--ad-swatch-grays-gray-2)` |
| `--ad-label` | `var(--ad-swatch-labels-1-primary-vibrant)` |
| `--ad-radius-capsule` | `1000px` |
| `--ad-radius-sm` | `10px` |
| `--ad-tertiary-fill` | `var(--ad-swatch-fills-3-tertiary-vibrant)` |
