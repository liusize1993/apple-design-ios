# Toolbar

```tsx
import { Toolbar } from "@liusize1993/apple-design-ios";
export default () => (
  <Toolbar items={[{ label: "Label" }, { label: "Label", selected: true }, { label: "Label", tinted: true }]} />
);
```

## API

| 属性 | 必填 | 类型 |
|---|---|---|
| items | 否 | `ToolbarItem[]`（icon/label/onClick/role/group/disabled/selected/tinted） |
| children | 否 | `ReactNode` |
| placement | 否 | `"bottom" \| "top"` |
| size | 否 | `34 \| 44 \| 48` |
| inactive | 否 | `boolean` |
| orientation | 否 | `"horizontal" \| "vertical"` |
| className | 否 | `string` |
| style | 否 | `CSSProperties` |
