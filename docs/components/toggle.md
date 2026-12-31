# Toggle 开关

```tsx
import { Toggle } from "@liusize1993/apple-design-ios";
export default () => (
  <div style={{ display: "flex", gap: 16 }}>
    <Toggle defaultChecked aria-label="Toggles" />
    <Toggle aria-label="Toggles" />
  </div>
);
```

## API

| 属性 | 必填 | 类型 |
|---|---|---|
| "aria-label" | 否 | `string` |
