# ActionSheet

```tsx
import { ActionSheet, showActionSheet } from "@liusize1993/apple-design-ios";
export default () => (
  <button onClick={() => showActionSheet({ actions: [{ label: "Label" }, { label: "Label", destructive: true }] })}>Play</button>
);
```
