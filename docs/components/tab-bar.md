# TabBar

```tsx
import { TabBar } from "@liusize1993/apple-design-ios";
export default () => (
  <TabBar value={0} onChange={() => {}} tabs={[{ label: "Label" }, { label: "Label" }]} />
);
```

## API

| 属性 | 必填 | 类型 |
|---|---|---|
| tabs | 是 | `TabItem[]`（label/icon 至少一个，另有 iconSelected/badge） |
| value | 是 | `number` |
| onChange | 是 | `(index: number) => void` |
| separateSearch | 否 | `boolean` |
| onSearch | 否 | `() => void` |
| searchSelected | 否 | `boolean` |
| minimized | 否 | `boolean` |
| className | 否 | `string` |
| style | 否 | `CSSProperties` |
