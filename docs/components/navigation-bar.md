# NavigationBar

```tsx
import { NavigationBar } from "@liusize1993/apple-design-ios";
export default () => (
  <div>
    <NavigationBar
      title="Title"
      variant="large"
      onBack={() => {}}
      actions={[{ icon: "＋", onClick: () => {} }]}
    />
    <NavigationBar title="Title" variant="inline" onBack={() => {}} />
  </div>
);
```
