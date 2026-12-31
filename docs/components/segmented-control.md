# SegmentedControl 分段控件

```tsx
import { SegmentedControl } from "@liusize1993/apple-design-ios";
export default () => (
  <SegmentedControl options={[{ label: "Label" }, { label: "Label" }, { label: "Label" }]} />
);
```

## API

| 属性 | 必填 | 类型 |
|---|---|---|
| options | 是 | `Segment[]`（label/icon） |
| value | 否 | `number` |
| defaultValue | 否 | `number` |
| onChange | 否 | `(index: number) => void` |
| size | 否 | `"large" \| "small"` |
| disabled | 否 | `boolean` |
| className | 否 | `string` |
| style | 否 | `CSSProperties` |
