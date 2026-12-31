import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { PageControl } from "../PageControl";

describe("PageControl", () => {
  it("does not render when count is one or less", () => {
    const { container } = render(<PageControl count={1} value={0} />);
    expect(container.firstChild).toBeNull();
  });

  it("renders the expected number of page indicators", () => {
    const { container } = render(<PageControl count={4} value={0} />);
    expect(container.querySelectorAll(".ad-page-control__dot")).toHaveLength(4);
  });

  it("calls onChange with the clicked page index", () => {
    const onChange = vi.fn();
    render(<PageControl count={4} value={0} onChange={onChange} />);
    const dots = screen.getAllByRole("button");
    fireEvent.click(dots[2]);
    expect(onChange).toHaveBeenCalledWith(2);
  });

  it("does not change controlled value after a click", () => {
    const onChange = vi.fn();
    render(<PageControl count={4} value={1} onChange={onChange} />);
    const dots = screen.getAllByRole("button");
    fireEvent.click(dots[3]);
    expect(onChange).toHaveBeenCalledWith(3);
    expect(dots[1].className).toContain("--current");
  });

  it("renders a non-interactive indicator when onChange is omitted", () => {
    render(<PageControl count={3} value={1} />);
    expect(screen.getAllByRole("button")[0]).toBeDisabled();
  });
});
