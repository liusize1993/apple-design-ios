# Menu

```tsx
import { Menu, showMenu } from "@liusize1993/apple-design-ios";
export default () => (
  <button onClick={(e) => showMenu({ anchor: e.currentTarget, items: [{ label: "Label" }, { label: "Label" }] })}>Play</button>
);
```
