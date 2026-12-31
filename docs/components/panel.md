---
title: Panel 侧边栏
group:
  title: 导航
  order: 3
---

# Panel 侧边栏

悬浮侧边栏导航，分组与选中态照套件。

## 何时使用

悬浮侧边栏导航，分组与选中态照套件。

## 示例

### 基本用法

```tsx
import { Panel, PanelSection, PanelItem } from "@liusize1993/apple-design-ios";

export default () => (
  <Panel><PanelSection title="Header"><PanelItem title="Title" selected /><PanelItem title="Title" /></PanelSection></Panel>
);
```

## 属性

### PanelProps

| 属性 | 必填 | 类型 |
|---|---|---|
| variant | 否 | `"fullscreen" \| "floating"` |
| header | 否 | `ReactNode` |
| footer | 否 | `ReactNode` |
| search | 否 | `{ placeholder?: string; onChange?: (value: string) => void }` |
| children | 否 | `ReactNode` |
| className | 否 | `string` |
| style | 否 | `CSSProperties` |

### PanelSectionProps

| 属性 | 必填 | 类型 |
|---|---|---|
| title | 否 | `string` |
| children | 否 | `ReactNode` |
| className | 否 | `string` |
| style | 否 | `CSSProperties` |

### PanelItemProps

| 属性 | 必填 | 类型 |
|---|---|---|
| title | 是 | `string` |
| icon | 否 | `ReactNode` |
| selected | 否 | `boolean` |
| disabled | 否 | `boolean` |
| level | 否 | `0 \| 1 \| 2` |
| trailing | 否 | `PanelTrailing` |
| onClick | 否 | `() => void` |
| children | 否 | `ReactNode` |
| className | 否 | `string` |
| style | 否 | `CSSProperties` |

## CSS 变量

| 变量 | 默认值 |
|---|---|
| `--ad-blue` | `var(--ad-swatch-system-colors-8-blue)` |
| `--ad-fill` | `var(--ad-swatch-fills-1-primary-vibrant)` |
| `--ad-grouped-background` | `var(--ad-swatch-backgrounds-grouped-primary-elevated)` |
| `--ad-label` | `var(--ad-swatch-labels-1-primary-vibrant)` |
| `--ad-panel-icon` | `#0088ff` |
| `--ad-panel-selection` | `#00000014` |
| `--ad-secondary-label` | `var(--ad-swatch-labels-2-secondary-vibrant)` |
| `--ad-separator` | `var(--ad-swatch-separators-non-opaque)` |
