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

  it("同 name 非受控分组：选中一项其余自动退选", () => {
    render(
      <>
        <Radio name="freq" value="daily" defaultChecked>每日</Radio>
        <Radio name="freq" value="weekly">每周</Radio>
      </>,
    );
    const [daily, weekly] = screen.getAllByRole("radio");
    expect(daily).toBeChecked();
    fireEvent.click(weekly);
    expect(weekly).toBeChecked();
    expect(daily).not.toBeChecked();
    // 备注: 外观选中态也要跟着退，不能只退原生勾选
    expect(daily.closest(".ad-radio")?.className).not.toContain("is-checked");
  });

  it("同 name 多个 defaultChecked 只保留最后一个", () => {
    render(
      <>
        <Radio name="freq2" value="a" defaultChecked>甲</Radio>
        <Radio name="freq2" value="b" defaultChecked>乙</Radio>
      </>,
    );
    const [a, b] = screen.getAllByRole("radio");
    expect(a).not.toBeChecked();
    expect(b).toBeChecked();
  });
});
