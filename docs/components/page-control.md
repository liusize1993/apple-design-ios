# PageControl

```tsx
import { PageControl } from "@liusize1993/apple-design-ios";
export default () => (
  <PageControl count={5} value={0} background />
);
```

## API

| 属性 | 必填 | 类型 |
|---|---|---|
| count | 是 | `number` |
| value | 是 | `number` |
| onChange | 否 | `(index: number) => void` |
| tint | 否 | `string` |
| background | 否 | `boolean` |
| className | 否 | `string` |
| style | 否 | `CSSProperties` |
