---
title: Slider 滑动输入条
group:
  title: 数据录入
  order: 4
---

# Slider 滑动输入条

拖动选择连续数值。

## 何时使用

拖动选择连续数值。

## 示例

### 基本用法

```tsx
import { Slider } from "@liusize1993/apple-design-ios";

export default () => (
  <Slider defaultValue={0.5} />
);
```

## 属性

### SliderProps

| 属性 | 必填 | 类型 |
|---|---|---|
| value | 否 | `number` |
| defaultValue | 否 | `number` |
| min | 否 | `number` |
| max | 否 | `number` |
| step | 否 | `number` |
| onChange | 否 | `(value: number) => void` |
| disabled | 否 | `boolean` |
| tint | 否 | `string` |
| leadingGlyph | 否 | `ReactNode` |
| trailingGlyph | 否 | `ReactNode` |
| className | 否 | `string` |
| style | 否 | `CSSProperties` |

## CSS 变量

| 变量 | 默认值 |
|---|---|
| `--ad-label` | `var(--ad-swatch-labels-1-primary-vibrant)` |
| `--ad-mac-height` | `24px` |
| `--ad-mac-slider-knob-height` | `16px` |
| `--ad-mac-slider-knob-pressed-height` | `20px` |
| `--ad-mac-slider-knob-pressed-width` | `25px` |
| `--ad-mac-slider-knob-width` | `20px` |
| `--ad-mac-slider-track-fill` | `#0000001a` |
| `--ad-mac-slider-track-height` | `6px` |
| `--ad-mac-slider-width` | `100px` |
| `--ad-quaternary-label` | `var(--ad-swatch-labels-4-quaternary-vibrant)` |
| `--ad-radius-capsule` | `1000px` |
| `--ad-slider-tint` | `组件内定义` |
| `--ad-tint` | `var(--ad-blue)` |
