---
title: Drawer 侧边栏
group:
  title: 导航
  order: 3
---

# Drawer 侧边栏

侧边栏导航，按钮弹出滑入，点遮罩或 Esc 关闭。

## 何时使用

侧边栏导航，按钮弹出滑入，点遮罩或 Esc 关闭。

## 示例

### 基本用法

```tsx
import { useState } from "react";
import { Button, Drawer, DrawerSection, DrawerItem } from "@apple-design/ios";

export default () => {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(0);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Play</Button>
      <Drawer open={open} onChange={setOpen}>
        <DrawerSection title="Header">
          <DrawerItem title="Title" selected={selected === 0} onClick={() => setSelected(0)} />
          <DrawerItem title="Title" selected={selected === 1} onClick={() => setSelected(1)} />
        </DrawerSection>
      </Drawer>
    </>
  );
};
```

## 属性

### DrawerProps

| 属性 | 必填 | 类型 |
|---|---|---|
| variant | 否 | `"fullscreen" \| "floating"` |
| open | 否 | `boolean` |
| defaultOpen | 否 | `boolean` |
| onChange | 否 | `(open: boolean) => void` |
| side | 否 | `"left" \| "right"` |
| maskClosable | 否 | `boolean` |
| header | 否 | `ReactNode` |
| footer | 否 | `ReactNode` |
| search | 否 | `{ placeholder?: string; onChange?: (value: string) => void }` |
| children | 否 | `ReactNode` |
| className | 否 | `string` |
| style | 否 | `CSSProperties` |

### DrawerSectionProps

| 属性 | 必填 | 类型 |
|---|---|---|
| title | 否 | `string` |
| children | 否 | `ReactNode` |
| className | 否 | `string` |
| style | 否 | `CSSProperties` |

### DrawerItemProps

| 属性 | 必填 | 类型 |
|---|---|---|
| title | 是 | `string` |
| icon | 否 | `ReactNode` |
| selected | 否 | `boolean` |
| disabled | 否 | `boolean` |
| level | 否 | `0 \| 1 \| 2` |
| trailing | 否 | `DrawerTrailing` |
| onClick | 否 | `() => void` |
| children | 否 | `ReactNode` |
| className | 否 | `string` |
| style | 否 | `CSSProperties` |

## CSS 变量

| 变量 | 默认值 |
|---|---|
| `--ad-blue` | `var(--ad-swatch-system-colors-8-blue)` |
| `--ad-drawer-icon` | `#0088ff` |
| `--ad-drawer-selection` | `#00000014` |
| `--ad-fill` | `var(--ad-swatch-fills-1-primary-vibrant)` |
| `--ad-grouped-background` | `var(--ad-swatch-backgrounds-grouped-primary-elevated)` |
| `--ad-label` | `var(--ad-swatch-labels-1-primary-vibrant)` |
| `--ad-overlay-z` | `组件内定义` |
| `--ad-scrim` | `rgb(41 41 58 / 0.23)` |
| `--ad-secondary-label` | `var(--ad-swatch-labels-2-secondary-vibrant)` |
| `--ad-separator` | `var(--ad-swatch-separators-non-opaque)` |
