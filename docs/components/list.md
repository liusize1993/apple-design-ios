---
title: List 列表
group:
  title: 展示
  order: 6
---

# List 列表

分组列表行，支持左滑操作与全滑删除。

## 何时使用

分组列表行，支持左滑操作与全滑删除。

## 示例

### 基本用法

```tsx
import { List, ListGroup, ListItem } from "@liusize1993/apple-design-ios";

export default () => (
  <List>
    <ListGroup title="Header">
      <ListItem title="Title" value="Value" accessory="chevron" />
      <ListItem title="Title" value="Value" />
    </ListGroup>
  </List>
);
```

## 属性

### ListItemProps

| 属性 | 必填 | 类型 |
|---|---|---|
| title | 是 | `ReactNode` |
| subtitle | 否 | `ReactNode` |
| value | 否 | `ReactNode` |
| icon | 否 | `ListItemIcon` |
| accessory | 否 | `ListItemAccessory` |
| trailing | 否 | `ReactNode` |
| variant | 否 | `ListItemVariant` |
| destructive | 否 | `boolean` |
| disabled | 否 | `boolean` |
| onClick | 否 | `() => void` |
| className | 否 | `string` |
| swipe | 否 | `ListItemSwipe` |

## CSS 变量

| 变量 | 默认值 |
|---|---|
| `--ad-background` | `var(--ad-swatch-backgrounds-primary-elevated)` |
| `--ad-font` | `-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "MiSans", "PingFang SC", "Helvetica Neue", Arial, sans-serif` |
| `--ad-gray` | `var(--ad-swatch-grays-gray)` |
| `--ad-gray5` | `var(--ad-swatch-grays-gray-5)` |
| `--ad-grouped-background` | `var(--ad-swatch-backgrounds-grouped-primary-elevated)` |
| `--ad-label` | `var(--ad-swatch-labels-1-primary-vibrant)` |
| `--ad-list-margin` | `16px` |
| `--ad-on-tint` | `#ffffff` |
| `--ad-readable-width` | `672px` |
| `--ad-red` | `var(--ad-swatch-system-colors-1-red)` |
| `--ad-row-height` | `52px` |
| `--ad-row-height-tall` | `68px` |
| `--ad-secondary-grouped-background` | `var(--ad-swatch-backgrounds-grouped-secondary-elevated)` |
| `--ad-secondary-label` | `var(--ad-swatch-labels-2-secondary-vibrant)` |
| `--ad-tertiary-label` | `var(--ad-swatch-labels-3-tertiary-vibrant)` |
| `--ad-text-body` | `400 17px/22px var(--ad-font)` |
| `--ad-tint` | `var(--ad-blue)` |
