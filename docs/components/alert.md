# Alert

```tsx
import { Button, showAlert } from "@liusize1993/apple-design-ios";
export default () => (
  <Button
    onClick={() =>
      showAlert({
        title: "Title",
        message: "Message",
        actions: [
          { label: "Label", role: "cancel" },
          { label: "Label", preferred: true },
        ],
      })
    }
  >
    Play
  </Button>
);
```
