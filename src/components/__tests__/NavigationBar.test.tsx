import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { NavigationBar } from "../NavigationBar";

describe("NavigationBar", () => {
  it("默认以 large 形态渲染标题，且 large 与 inline 形态结构不同", () => {
    const def = render(<NavigationBar title="标题" />);
    const large = render(<NavigationBar title="标题" variant="large" />);
    const inline = render(<NavigationBar title="标题" variant="inline" />);
    // 备注：不传 variant 时按 large 默认形态渲染标题
    expect(def.container.textContent).toContain("标题");
    expect(large.container.textContent).toContain("标题");
    expect(inline.container.textContent).toContain("标题");
    // 备注：标题相同时，形态切换应体现在类名或 DOM 结构上，不做像素断言
    expect(large.container.innerHTML).not.toBe(inline.container.innerHTML);
    expect(def.container.innerHTML).not.toBe(inline.container.innerHTML);
  });

  it("未传 onBack 不渲染返回按钮，传入后点击触发回调", () => {
    const withoutBack = render(<NavigationBar title="无返回按钮" />);
    expect(withoutBack.container.querySelectorAll("button").length).toBe(0);

    const onBack = vi.fn();
    const withBack = render(<NavigationBar title="有返回按钮" onBack={onBack} />);
    const buttons = withBack.container.querySelectorAll("button");
    expect(buttons.length).toBe(1);
    fireEvent.click(buttons[0]);
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it("传入 backLabel 时返回按钮展示文案并响应点击", () => {
    const onBack = vi.fn();
    const { container } = render(
      <NavigationBar title="详情" backLabel="返回" onBack={onBack} />,
    );
    // 备注：玻璃胶囊形态的返回按钮带文字标签
    const label = screen.getByText("返回");
    expect(container.contains(label)).toBe(true);
    fireEvent.click(label);
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it("actions 中每个图标按钮独立触发对应回调", () => {
    const onSearch = vi.fn();
    const onMore = vi.fn();
    const { container } = render(
      <NavigationBar
        title="列表"
        actions={[
          { icon: <span>搜索</span>, onClick: onSearch },
          { icon: <span>更多</span>, onClick: onMore },
        ]}
      />,
    );
    expect(container.querySelectorAll("button").length).toBe(2);

    fireEvent.click(screen.getByText("搜索"));
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onMore).not.toHaveBeenCalled();

    fireEvent.click(screen.getByText("更多"));
    expect(onMore).toHaveBeenCalledTimes(1);
  });

  it("trailing 按顺序渲染在 actions 之后", () => {
    const { container } = render(
      <NavigationBar
        title="尾部"
        actions={[{ icon: <span>动作</span> }]}
        trailing={<span>自定义尾部</span>}
      />,
    );
    const html = container.innerHTML;
    expect(html).toContain("动作");
    expect(html).toContain("自定义尾部");
    // 备注：trailing 追加在 actions 之后
    expect(html.indexOf("动作")).toBeLessThan(html.indexOf("自定义尾部"));
  });

  it("background 切换结构不同，className 与 style 合并到根节点", () => {
    const transparent = render(<NavigationBar title="标题" background="transparent" />);
    const material = render(<NavigationBar title="标题" background="material" />);
    expect(transparent.container.innerHTML).not.toBe(material.container.innerHTML);

    const styled = render(
      <NavigationBar title="样式" className="nav-extra" style={{ zIndex: 9 }} />,
    );
    const root = styled.container.firstChild as HTMLElement;
    expect(root.classList.contains("nav-extra")).toBe(true);
    expect(root.style.zIndex).toBe("9");
  });
});
