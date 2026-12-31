# Button 按钮

```tsx
import { Button } from "@liusize1993/apple-design-ios";
export default () => (
  <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
    <Button>Play</Button>
    <Button variant="gray">Play</Button>
    <Button variant="plain">Play</Button>
    <Button variant="glass">Label</Button>
    <Button variant="glassProminent">Label</Button>
    <Button role="destructive">Label</Button>
    <Button size="small">Play</Button>
    <Button size="large">Play</Button>
  </div>
);
```

## API

| 属性 | 必填 | 类型 |
|---|---|---|
| children | 否 | `ReactNode` |
| variant | 否 | `"prominent" \| "gray" \| "plain" \| "glass" \| "glassProminent"` |
| size | 否 | `"small" \| "medium" \| "large"` |
| role | 否 | `"destructive"` |
| tint | 否 | `string` |
| icon | 否 | `ReactNode` |
| disabled | 否 | `boolean` |
| onClick | 否 | `MouseEventHandler<HTMLButtonElement>` |
| type | 否 | `"button" \| "submit" \| "reset"` |
| fullWidth | 否 | `boolean` |
| className | 否 | `string` |
| style | 否 | `CSSProperties` |
