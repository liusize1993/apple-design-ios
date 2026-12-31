import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Radio } from "../Radio";

describe("Radio", () => {
  it("renders its label", () => {
    render(<Radio value="daily">每日</Radio>);
    expect(screen.getByText("每日")).toBeTruthy();
  });

  it("supports uncontrolled initial selection", () => {
    render(<Radio value="daily" defaultChecked>每日</Radio>);
    expect(screen.getByRole("radio")).toBeChecked();
  });

  it("calls onChange with its value when selected", () => {
    const onChange = vi.fn();
    render(<Radio value="weekly" onChange={onChange}>每周</Radio>);
    fireEvent.click(screen.getByRole("radio"));
    expect(onChange).toHaveBeenCalledWith("weekly");
  });

  it("keeps controlled selection unchanged without a parent update", () => {
    const onChange = vi.fn();
    render(<Radio value="weekly" checked={false} onChange={onChange}>每周</Radio>);
    const radio = screen.getByRole("radio");
    fireEvent.click(radio);
    expect(onChange).toHaveBeenCalledWith("weekly");
    expect(radio).not.toBeChecked();
  });

  it("does not invoke onChange when disabled", () => {
    const onChange = vi.fn();
    render(<Radio value="daily" disabled onChange={onChange}>每日</Radio>);
    const radio = screen.getByRole("radio");
    expect(radio).toBeDisabled();
    fireEvent.click(screen.getByText("每日"));
    expect(onChange).not.toHaveBeenCalled();
  });
});
