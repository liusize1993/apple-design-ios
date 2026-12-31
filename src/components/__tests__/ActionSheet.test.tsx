import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ActionSheet } from "../ActionSheet";

describe("ActionSheet", () => {
  it("renders title, message, and action rows", () => {
    render(
      <ActionSheet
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
      <ActionSheet open={false} actions={[]} onClose={vi.fn()} />,
    );

    expect(screen.queryByText("Choose action")).toBeNull();
  });

  it("calls action callback and dismisses", () => {
    const actionClick = vi.fn();
    const onClose = vi.fn();

    render(
      <ActionSheet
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
      <ActionSheet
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
});
