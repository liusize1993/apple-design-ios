import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Button, List, ListItem, ListGroup, Navbar, Tabbar } from "../src";
import "./demo.css";

/** iOS 库最小演示：导航栏 + 分组列表 + 底栏。 */
function Demo() {
  return (
    <div className="ad-root">
      <Navbar title="Title" />
      <List>
        <ListGroup header="Header">
          <ListItem title="Title" subtitle="Subtitle" />
        </ListGroup>
      </List>
      <Button>Play</Button>
      <Tabbar tabs={[{ label: "Tab 1", icon: null }, { label: "Tab 2", icon: null }]} value={0} onChange={() => {}} />
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<StrictMode><Demo /></StrictMode>);
