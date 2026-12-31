# Layout

```tsx
import {
  Layout,
  List,
  ListRow,
  ListSection,
  NavigationBar,
} from "@liusize1993/apple-design-ios";
export default () => (
  <Layout fullHeight={false}>
    <NavigationBar title="Title" variant="large" />
    <List>
      <ListSection header="Header">
        <ListRow title="Label" subtitle="Subtitle" />
        <ListRow title="Label" />
      </ListSection>
    </List>
  </Layout>
);
```
