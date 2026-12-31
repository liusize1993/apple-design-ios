# ActionSheet

```tsx
import { Button, showActionSheet } from "@liusize1993/apple-design-ios";
export default () => (
  <Button
    onClick={() =>
      showActionSheet({
        actions: [
          { label: "Label" },
          { label: "Label", role: "destructive" },
          { label: "Label", role: "cancel" },
        ],
      })
    }
  >
    Play
  </Button>
);
```
