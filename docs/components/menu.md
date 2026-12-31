# Menu

```tsx
import { Button, showMenu } from "@liusize1993/apple-design-ios";
export default () => (
  <Button
    onClick={(e) =>
      showMenu({
        anchor: e.currentTarget,
        items: [
          { label: "Action", subtitle: "Subtitle" },
          { label: "Action", shortcut: "⌘C" },
          { label: "Action", role: "destructive" },
        ],
      })
    }
  >
    Play
  </Button>
);
```

## API

| 属性 | 必填 | 类型 |
|---|---|---|
| items | 是 | `MenuItem[]`（label/icon/role/checked/disabled/separator/sectionTitle/onClick/subtitle/shortcut/submenu） |
| trigger | 否 | `ReactNode` |
| open | 否 | `boolean` |
| onClose | 否 | `() => void` |
| anchorRect | 否 | `MenuAnchorRect` |
| width | 否 | `number` |
| className | 否 | `string` |
| container | 否 | `HTMLElement \| null` |
| quickActions | 否 | `MenuQuickAction[]`（label/icon/role/disabled/onClick） |
