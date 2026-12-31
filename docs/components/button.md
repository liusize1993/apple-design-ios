# Button 按钮

```tsx
import { Button } from "@liusize1993/apple-design-ios";
export default () => (
  <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
    <Button>Play</Button>
    <Button variant="gray">Play</Button>
    <Button variant="plain">Play</Button>
    <Button role="destructive">Label</Button>
  </div>
);
```

## API

| 属性 | 必填 | 类型 |
|---|---|---|
| "aria-label" | 否 | `string` |
