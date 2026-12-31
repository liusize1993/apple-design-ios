import MobileDemoLayout from "dumi-theme-mobile/dist/layouts/DemoLayout";
import React from "react";

// 演示在手机框 iframe 里渲染：顶部留出状态栏/灵动岛高度，内容不被压住
export default function DemoLayout() {
  return (
    <div style={{ padding: "59px 16px 16px", boxSizing: "border-box" }}>
      <MobileDemoLayout />
    </div>
  );
}
