# Notification

```tsx
import { Button, notify } from "@liusize1993/apple-design-ios";
export default () => (
  <div style={{ padding: "96px 16px 16px" }}>
    <Button onClick={() => notify({ title: "Title", message: "Message" })}>
      Play
    </Button>
  </div>
);
```
