# ActivityView

```tsx
import { Button, showActivityView } from "@liusize1993/apple-design-ios";
export default () => (
  <Button
    onClick={() =>
      showActivityView({
        title: "Title",
        apps: [
          { label: "Label", icon: "L" },
          { label: "Label", icon: "L" },
          { label: "Label", icon: "L" },
          { label: "Label", icon: "L" },
        ],
        actions: [
          { label: "Label" },
          { label: "Label", separator: true },
          { label: "Label", role: "destructive" },
        ],
      })
    }
  >
    Play
  </Button>
);
```
