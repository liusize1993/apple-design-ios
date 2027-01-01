import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Searchbar } from "../Searchbar";

describe("Searchbar", () => {
it("渲染占位符、默认值与自定义 className", () => {
// 验证搜索框基础渲染及类名合并
const { container } = render(
<Searchbar defaultValue="音乐" placeholder="搜索" className="custom-search" />
);

const input = screen.getByPlaceholderText("搜索") as HTMLInputElement;
expect(input.value).toBe("音乐");
expect(container.firstElementChild?.className).toContain("custom-search");

});

it("非受控模式下输入更新本地值并触发 onChange", () => {
// 验证非受控输入时的本地状态同步更新
const onChange = vi.fn();
render(<Searchbar placeholder="搜索内容" onChange={onChange} />);

const input = screen.getByPlaceholderText("搜索内容") as HTMLInputElement;
fireEvent.change(input, { target: { value: "苹果" } });

expect(input.value).toBe("苹果");
expect(onChange).toHaveBeenCalledWith("苹果");

});

it("受控模式下展示受控 value 并回调 onChange", () => {
// 验证受控模式下外部值变更生效
const onChange = vi.fn();
const { rerender } = render(
<Searchbar value="旧关键词" placeholder="搜索" onChange={onChange} />
);

const input = screen.getByPlaceholderText("搜索") as HTMLInputElement;
expect(input.value).toBe("旧关键词");

fireEvent.change(input, { target: { value: "新关键词" } });
expect(onChange).toHaveBeenCalledWith("新关键词");
expect(input.value).toBe("旧关键词");

rerender(<Searchbar value="新关键词" placeholder="搜索" onChange={onChange} />);
expect(input.value).toBe("新关键词");

});

it("按下 Enter 触发 onSubmit 并传入当前文本", () => {
// 验证搜索提交回调接收当前输入文本
const onSubmit = vi.fn();
render(<Searchbar defaultValue="天气" placeholder="搜索" onSubmit={onSubmit} />);

const input = screen.getByPlaceholderText("搜索");
fireEvent.submit(input.closest("form")!);
expect(onSubmit).toHaveBeenCalledWith("天气");

});

it("传入 cancel 配置时点击取消按钮清空内容并触发回调", () => {
// 验证取消按钮显示、清空文本以及同时触发 onChange 和 cancel.onClick
const onChange = vi.fn();
const onCancel = vi.fn();
render(
<Searchbar
defaultValue="关键词"
placeholder="搜索"
onChange={onChange}
cancel={{ show: true, label: "取消", onClick: onCancel }}
/>
);

const cancelBtn = screen.getByText("取消");
fireEvent.click(cancelBtn);

const input = screen.getByPlaceholderText("搜索") as HTMLInputElement;
expect(input.value).toBe("");
expect(onChange).toHaveBeenCalledWith("");
expect(onCancel).toHaveBeenCalledTimes(1);

});

it("disabled 状态下禁用输入框", () => {
// 验证禁用状态阻止编辑
render(<Searchbar placeholder="搜索" disabled />);
const input = screen.getByPlaceholderText("搜索") as HTMLInputElement;
expect(input.disabled).toBe(true);
});

it("Konsta 动画：聚焦才弹 X 取消钮，点 X 清空收起", () => {
const { container } = render(<Searchbar placeholder="搜索" cancel={{ show: true }} />);
const input = screen.getByPlaceholderText("搜索") as HTMLInputElement;
const form = container.querySelector(".ad-searchbar")!;
expect(form.className).not.toContain("ad-searchbar--enabled");
fireEvent.focus(input);
expect(form.className).toContain("ad-searchbar--enabled");
fireEvent.change(input, { target: { value: "茅台" } });
const cancelBtn = container.querySelector(".ad-searchbar__cancel") as HTMLButtonElement;
fireEvent.click(cancelBtn);
expect(input.value).toBe("");
expect(form.className).not.toContain("ad-searchbar--enabled");
});
});

it("取消钮负边距等于钮宽，未聚焦不撑宽胶囊", async () => {
// 回归：margin-right -64 而钮宽 44 时 flex:1 胶囊被撑宽 20px 溢出；须为 -44
const { readFileSync } = await import("node:fs");
const css = readFileSync("src/components/Searchbar.css", "utf8");
expect(css).toContain("margin: 0 -44px 0 0;");
expect(css).not.toContain("margin: 0 -64px 0 0;");
});
