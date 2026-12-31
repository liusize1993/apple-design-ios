# Popover

```tsx
import { Button, showPopover } from "@liusize1993/apple-design-ios";
export default () => (
  <div style={{ padding: 16 }}>
    <Button
      onClick={(e) =>
        showPopover({ anchor: e.currentTarget, content: <p>Label</p> })
      }
    >
      Play
    </Button>
  </div>
);
```
