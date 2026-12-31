# Sheet

```tsx
import { Button, showSheet } from "@liusize1993/apple-design-ios";
export default () => (
  <div style={{ padding: 16 }}>
    <Button
      onClick={() => showSheet({ title: "Title", children: <p>Label</p> })}
    >
      Play
    </Button>
  </div>
);
```
