# ProgressIndicator

```tsx
import { ProgressIndicator } from "@liusize1993/apple-design-ios";
export default () => (
  <div style={{ display: "grid", gap: 16 }}>
    <ProgressIndicator variant="linear" value={0.5} />
    <ProgressIndicator variant="circular" size="small" />
    <ProgressIndicator variant="circular" />
    <ProgressIndicator variant="circular" size="large" />
    <ProgressIndicator variant="circular" label="Loading..." />
  </div>
);
```

## API

| 属性 | 必填 | 类型 |
|---|---|---|
| variant | 是 | `"linear" \| "circular"` |
| value | 否 | `number` |
| size | 否 | `"small" \| "regular" \| "large"` |
| tint | 否 | `string` |
| label | 否 | `string` |
| className | 否 | `string` |
| style | 否 | `CSSProperties` |
