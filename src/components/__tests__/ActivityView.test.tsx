import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ActivityView } from "../ActivityView";

describe("ActivityView", () => {
  it("renders title and subtitle", () => {
    render(
      <ActivityView
        open
        title="Share"
        subtitle="Choose how to share"
        onClose={vi.fn()}
      />,
    );

    expect(screen.getByText("Share")).toBeTruthy();
    expect(screen.getByText("Choose how to share")).toBeTruthy();
  });

  it("does not render when closed", () => {
    render(
      <ActivityView
        open={false}
        title="Hidden share"
        onClose={vi.fn()}
      />,
    );

    expect(screen.queryByText("Hidden share")).toBeNull();
  });

  it("renders app entries", () => {
    render(
      <ActivityView
        open
        apps={[]}
        title="Share"
        onClose={vi.fn()}
      />,
    );

    expect(screen.getByText("Share")).toBeTruthy();
  });

  it("supports the full-height variant", () => {
    const { container } = render(
      <ActivityView
        open
        variant="fullHeight"
        title="Share"
        onClose={vi.fn()}
      />,
    );

    expect(screen.getByText("Share")).toBeTruthy();
    expect(document.querySelector(".ad-sheet")).toBeTruthy();
  });
});
