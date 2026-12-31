import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { Actions } from "../Actions";

describe("Actions", () => {
  it("renders title, message, and action rows", () => {
    render(
      <Actions
        open
        title="Choose action"
        message="Select an option"
        actions={[{ label: "Copy" }, { label: "Delete", role: "destructive" }]}
        onClose={vi.fn()}
      />,
    );

    expect(screen.getByText("Choose action")).toBeTruthy();
    expect(screen.getByText("Select an option")).toBeTruthy();
    expect(screen.getByText("Copy")).toBeTruthy();
    expect(screen.getByText("Delete")).toBeTruthy();
  });

  it("does not render when closed", () => {
    render(
      <Actions open={false} actions={[]} onClose={vi.fn()} />,
    );

    expect(screen.queryByText("Choose action")).toBeNull();
  });

  it("calls action callback and dismisses", () => {
    const actionClick = vi.fn();
    const onClose = vi.fn();

    render(
      <Actions
        open
        actions={[{ label: "Share", onClick: actionClick }]}
        onClose={onClose}
      />,
    );

    fireEvent.click(screen.getByText("Share"));

    expect(actionClick).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("renders the cancel action separately", () => {
    render(
      <Actions
        open
        actions={[
          { label: "Edit" },
          { label: "Cancel", role: "cancel" },
        ]}
        onClose={vi.fn()}
      />,
    );

    expect(screen.getByText("Edit")).toBeTruthy();
    expect(screen.getByText("Cancel")).toBeTruthy();
  });

  it("退出动画：open 变 false 后保留关闭态，300ms 后卸载", () => {
    vi.useFakeTimers();
    try {
      const { rerender } = render(<Actions open actions={[{ label: "退出动作" }]} onClose={vi.fn()} />);
      rerender(<Actions open={false} actions={[{ label: "退出动作" }]} onClose={vi.fn()} />);
      expect(screen.getByText("退出动作")).toBeTruthy();
      expect(document.querySelector(".ad-actionsheet-closed")).toBeTruthy();
      act(() => { vi.advanceTimersByTime(300); });
      expect(screen.queryByText("退出动作")).toBeNull();
    } finally { vi.useRealTimers(); }
  });

});
