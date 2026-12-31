import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Checkbox } from "../Checkbox";

describe("Checkbox", () => {
  it("renders its label", () => {
    render(<Checkbox>同意条款</Checkbox>);
    expect(screen.getByText("同意条款")).toBeTruthy();
  });

  it("supports uncontrolled initial state and updates locally", () => {
    render(<Checkbox defaultChecked>记住我</Checkbox>);
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).toBeChecked();
    fireEvent.click(checkbox);
    expect(checkbox).not.toBeChecked();
  });

  it("calls onChange with the new checked value", () => {
    const onChange = vi.fn();
    render(<Checkbox onChange={onChange}>选项</Checkbox>);
    fireEvent.click(screen.getByRole("checkbox"));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it("keeps controlled state unchanged without a parent update", () => {
    const onChange = vi.fn();
    render(<Checkbox checked={false} onChange={onChange}>选项</Checkbox>);
    const checkbox = screen.getByRole("checkbox");
    fireEvent.click(screen.getByText("选项"));
    expect(onChange).toHaveBeenCalledWith(true);
    expect(checkbox).not.toBeChecked();
  });

  it("does not change when disabled", () => {
    const onChange = vi.fn();
    render(<Checkbox disabled defaultChecked onChange={onChange}>选项</Checkbox>);
    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).toBeDisabled();
    fireEvent.click(screen.getByText("选项"));
    expect(checkbox).toBeChecked();
    expect(onChange).not.toHaveBeenCalled();
  });
});
