import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Button, List, ListRow, ListSection, NavigationBar, TabBar } from "../src";
import "./demo.css";

/** iOS 库最小演示：导航栏 + 分组列表 + 底栏。 */
function Demo() {
  return (
    <div className="ad-root">
      <NavigationBar title="Title" />
      <List>
        <ListSection header="Header">
          <ListRow title="Title" subtitle="Subtitle" />
        </ListSection>
      </List>
      <Button>Play</Button>
      <TabBar tabs={[{ label: "Tab 1", icon: null }, { label: "Tab 2", icon: null }]} value={0} onChange={() => {}} />
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<StrictMode><Demo /></StrictMode>);
