# Toggle 开关

```tsx
import { Toggle } from "@liusize1993/apple-design-ios";
export default () => (
  <div style={{ display: "flex", gap: 16 }}>
    <Toggle defaultChecked />
    <Toggle />
  </div>
);
```

## API

| 属性 | 必填 | 类型 |
|---|---|---|
| checked | 否 | `boolean` |
| defaultChecked | 否 | `boolean` |
| onChange | 否 | `(checked: boolean) => void` |
| disabled | 否 | `boolean` |
| className | 否 | `string` |
| style | 否 | `CSSProperties` |
