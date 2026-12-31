import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { FaceID } from "../FaceID";

describe("FaceID", () => {
  it("默认渲染 authenticating 字形", () => {
    const { container } = render(<FaceID />);
    // 备注：默认状态应渲染 SVG 字形
    expect(container.querySelector("svg")).toBeTruthy();
    expect(container.firstChild).toBeTruthy();
  });

  it("success 状态与 authenticating 字形结构不同", () => {
    const auth = render(<FaceID variant="authenticating" />);
    const success = render(<FaceID variant="success" />);
    // 备注：success 为圆圈加对勾，结构应与默认字形不同
    expect(auth.container.querySelector("svg")).toBeTruthy();
    expect(success.container.querySelector("svg")).toBeTruthy();
    expect(auth.container.innerHTML).not.toBe(success.container.innerHTML);
  });

  it("variant 变化时重新渲染为 success 结构", () => {
    const { container, rerender } = render(<FaceID variant="authenticating" />);
    const before = container.innerHTML;
    rerender(<FaceID variant="success" />);
    expect(container.innerHTML).not.toBe(before);
  });

  it("className 与 style 合并到根节点", () => {
    const { container } = render(
      <FaceID className="faceid-extra" style={{ opacity: 0.5 }} />,
    );
    const root = container.firstChild as Element;
    expect(root.classList.contains("faceid-extra")).toBe(true);
    expect((root as HTMLElement).style.opacity).toBe("0.5");
  });
});
