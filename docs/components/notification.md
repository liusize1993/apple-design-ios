---
title: Notification 通知横幅
group:
  title: 反馈
  order: 5
---

# Notification 通知横幅

顶部横幅通知，函数式调用。

## 何时使用

顶部横幅通知，函数式调用。

## 示例

### 函数式调用

```tsx
import { Button, Notification, notify } from "@liusize1993/apple-design-ios";

export default () => (
  <Button onClick={() => notify({ title: "Title", message: "Message" })}>Play</Button>
);
```

## 属性

### NotificationProps

| 属性 | 必填 | 类型 |
|---|---|---|
| open | 是 | `boolean` |
| title | 是 | `ReactNode` |
| message | 否 | `ReactNode` |
| icon | 否 | `ReactNode` |
| iconBackground | 否 | `string` |
| time | 否 | `string` |
| autoDismiss | 否 | `number` |
| onClose | 否 | `() => void` |
| onClick | 否 | `() => void` |
| className | 否 | `string` |
| container | 否 | `HTMLElement \| null` |

## CSS 变量

| 变量 | 默认值 |
|---|---|
| `--ad-font` | `-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "MiSans", "PingFang SC", "Helvetica Neue", Arial, sans-serif` |
| `--ad-gray5` | `var(--ad-swatch-grays-gray-5)` |
| `--ad-host-top-inset` | `组件内定义` |
| `--ad-label` | `var(--ad-swatch-labels-1-primary-vibrant)` |
| `--ad-mac-notification-height` | `77px` |
| `--ad-mac-notification-radius` | `20px` |
| `--ad-mac-notification-width` | `344px` |
| `--ad-on-tint` | `#ffffff` |
| `--ad-overlay-z` | `组件内定义` |
