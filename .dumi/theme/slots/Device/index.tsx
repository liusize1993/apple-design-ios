import { useSiteData } from "dumi";
import React from "react";
import "./index.css";

// 手机模拟器框：dumi-theme-mobile 自带的 Device 只是一个无边框 iframe，
// 桌面上看像普通分栏、手机上更看不出是手机模式。这里覆盖该插槽，
// 给演示套上 iPhone 机身（黑边框、灵动岛、侧键、圆角屏幕）。
export default function Device(props: { url: string; inlineHeight?: number }) {
  const { themeConfig } = useSiteData();
  const width = themeConfig.deviceWidth ?? 393;
  return (
    <div className="ad-phone-wrap">
      <div
        className="ad-phone-frame"
        style={{ width: `min(${width + 22}px, calc(100vw - 24px))` }}
      >
        <span className="ad-phone-btn ad-phone-btn--power" />
        <span className="ad-phone-btn ad-phone-btn--vol-up" />
        <span className="ad-phone-btn ad-phone-btn--vol-down" />
        <div className="ad-phone-screen">
          <span className="ad-phone-island" />
          <iframe title="dumi-previewer" src={props.url} />
        </div>
      </div>
    </div>
  );
}
