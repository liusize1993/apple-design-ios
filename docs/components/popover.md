# Popover

```tsx
import { Popover, showPopover } from "@liusize1993/apple-design-ios";
export default () => (
  <button onClick={(e) => showPopover({ anchor: e.currentTarget, content: <p>Label</p> })}>Play</button>
);
```
