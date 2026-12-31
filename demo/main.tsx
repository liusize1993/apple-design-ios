import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Button, List, ListRow, ListSection, NavigationBar, TabBar } from "../src";
import "./demo.css";

/** iOS 库最小演示：导航栏 + 分组列表 + 底栏。 */
function Demo() {
  return (
    <div className="ad-root">
      <NavigationBar title="iOS 组件库" />
      <List>
        <ListSection header="示例">
          <ListRow title="列表行" subtitle="移动端密度" />
        </ListSection>
      </List>
      <Button>按钮</Button>
      <TabBar tabs={[{ label: "首页", icon: null }, { label: "我的", icon: null }]} value={0} onChange={() => {}} />
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<StrictMode><Demo /></StrictMode>);
