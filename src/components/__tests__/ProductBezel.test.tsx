import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ProductBezel } from "../ProductBezel";

describe("ProductBezel", () => {
  it("渲染传入的屏幕内容 children", () => {
    const { container } = render(
      <ProductBezel>
        <div>屏幕内容</div>
      </ProductBezel>,
    );
    expect(container.textContent).toContain("屏幕内容");
  });

  it("不传 children 时渲染空白屏幕", () => {
    const { container } = render(<ProductBezel />);
    // 备注：无内容时仍渲染机身外壳，屏幕区无文本
    expect(container.firstChild).toBeTruthy();
    expect((container.textContent ?? "").trim()).toBe("");
  });

  it("dynamicIsland 为 false 时不渲染灵动岛", () => {
    const withIsland = render(<ProductBezel />);
    const withoutIsland = render(<ProductBezel dynamicIsland={false} />);
    expect(withIsland.container.innerHTML).not.toBe(withoutIsland.container.innerHTML);
  });

  it("homeIndicator 为 false 时不渲染底部指示条", () => {
    const withIndicator = render(<ProductBezel />);
    const withoutIndicator = render(<ProductBezel homeIndicator={false} />);
    expect(withIndicator.container.innerHTML).not.toBe(withoutIndicator.container.innerHTML);
  });

  it("children 更新时屏幕内容随之更新", () => {
    const { rerender } = render(
      <ProductBezel>
        <span>第一页</span>
      </ProductBezel>,
    );
    expect(screen.getByText("第一页")).toBeTruthy();

    rerender(
      <ProductBezel>
        <span>第二页</span>
      </ProductBezel>,
    );
    expect(screen.getByText("第二页")).toBeTruthy();
    expect(screen.queryByText("第一页")).toBeNull();
  });

  it("className 与 style 合并到根节点", () => {
    const { container } = render(
      <ProductBezel className="bezel-extra" style={{ zIndex: 2 }} />,
    );
    const root = container.firstChild as HTMLElement;
    expect(root.classList.contains("bezel-extra")).toBe(true);
    expect(root.style.zIndex).toBe("2");
  });
});
