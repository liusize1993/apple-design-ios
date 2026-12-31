# Slider

```tsx
import { Slider } from "@liusize1993/apple-design-ios";
export default () => (
  <Slider defaultValue={0.5} />
);
```

## API

| 属性 | 必填 | 类型 |
|---|---|---|
| value | 否 | `number` |
| defaultValue | 否 | `number` |
| min | 否 | `number` |
| max | 否 | `number` |
| step | 否 | `number` |
| onChange | 否 | `(value: number) => void` |
| disabled | 否 | `boolean` |
| tint | 否 | `string` |
| leadingGlyph | 否 | `ReactNode` |
| trailingGlyph | 否 | `ReactNode` |
| className | 否 | `string` |
| style | 否 | `CSSProperties` |
