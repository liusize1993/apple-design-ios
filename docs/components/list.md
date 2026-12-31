# List 列表

```tsx
import { List, ListSection, ListRow, Toggle } from "@liusize1993/apple-design-ios";
export default () => (
  <List>
    <ListSection header="Header">
      <ListRow title="Title" accessory="chevron" />
      <ListRow title="Title" value="Detail" accessory="chevron" />
      <ListRow title="Title" />
    </ListSection>
  </List>
);
```
