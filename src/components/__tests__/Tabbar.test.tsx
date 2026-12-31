import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Tabbar } from "../Tabbar";

describe("Tabbar", () => {
it("渲染标签文字、选中/未选中图标与角标 badge", () => {
// 验证当前选中项显示 iconSelected，未选中项显示 icon，角标正确展示
const tabs = [
{ label: "首页", icon: <span>HOME_OUT</span>, iconSelected: <span>HOME_FILL</span> },
{ label: "消息", icon: <span>MSG_OUT</span>, badge: 5 },
];

render(<Tabbar tabs={tabs} value={0} onChange={vi.fn()} />);

expect(screen.getByText("首页")).toBeTruthy();
expect(screen.getByText("HOME_FILL")).toBeTruthy();
expect(screen.queryByText("HOME_OUT")).toBeNull();
expect(screen.getByText("消息")).toBeTruthy();
expect(screen.getByText("MSG_OUT")).toBeTruthy();
expect(screen.getByText("5")).toBeTruthy();

});

it("点击标签触发 onChange 并传入对应下标", () => {
// 验证切换标签时回调下标正确
const onChange = vi.fn();
const tabs = [{ label: "发现" }, { label: "收藏" }, { label: "我的" }];

render(<Tabbar tabs={tabs} value={0} onChange={onChange} />);

fireEvent.click(screen.getByText("收藏"));
expect(onChange).toHaveBeenCalledWith(1);

fireEvent.click(screen.getByText("我的"));
expect(onChange).toHaveBeenCalledWith(2);

});

it("纯文字标签（无图标）也渲染角标 badge", () => {
const tabs = [{ label: "消息", badge: 3 }, { label: "我的" }];
render(<Tabbar tabs={tabs} defaultValue={0} />);
expect(screen.getByText("3")).toBeTruthy();
});

it("separateSearch 为 true 时渲染独立搜索按钮并触发 onSearch", () => {
// 验证启用独立搜索按钮后点击触发 onSearch 回调
const onSearch = vi.fn();
const tabs = [{ label: "浏览" }, { label: "设置" }];

const { container } = render(
  <Tabbar
    tabs={tabs}
    value={0}
    onChange={vi.fn()}
    separateSearch
    onSearch={onSearch}
  />
);

const buttons = container.querySelectorAll("button");
expect(buttons.length).toBe(3);

fireEvent.click(buttons[2]);
expect(onSearch).toHaveBeenCalledTimes(1);

});

it("searchSelected 状态变化时更新视觉类名", () => {
// 验证独立搜索按钮处于选中态时渲染不同类名
const tabs = [{ label: "首页" }, { label: "分类" }];
const { container, rerender } = render(
<Tabbar tabs={tabs} value={0} onChange={vi.fn()} separateSearch searchSelected={false} />
);
const normalSearchClass = container.querySelectorAll("button")[2]?.className ?? "";

rerender(
  <Tabbar tabs={tabs} value={0} onChange={vi.fn()} separateSearch searchSelected />
);
const selectedSearchClass = container.querySelectorAll("button")[2]?.className ?? "";

expect(selectedSearchClass).not.toBe(normalSearchClass);

});

it("minimized 收起形态切换类名并透传 className 与 style", () => {
// 验证收起态根节点类名变化且保留选中标签与自定义属性
const tabs = [{ label: "主页" }, { label: "资料" }];
const { container, rerender } = render(
<Tabbar
tabs={tabs}
value={0}
onChange={vi.fn()}
className="custom-tabbar"
style={{ opacity: 0.9 }}
/>
);
const normalClass = container.firstElementChild?.className ?? "";
expect(normalClass).toContain("custom-tabbar");

rerender(
  <Tabbar
    tabs={tabs}
    value={0}
    onChange={vi.fn()}
    minimized
    className="custom-tabbar"
    style={{ opacity: 0.9 }}
  />
);
const minimizedClass = container.firstElementChild?.className ?? "";
expect(minimizedClass).not.toBe(normalClass);
expect(screen.getByText("主页")).toBeTruthy();

});
});
