import { useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import "./SegmentedControl.css";

/** 单个分段：文字标签，可选左侧图标。 */
export interface Segment {
  /** 分段文字。 */
  label: string;
  /** 分段图标（任意 ReactNode，如内联 SVG），显示在文字左侧。 */
  icon?: ReactNode;
}

export interface SegmentedControlProps {
  /** 分段列表，2–5 段，等宽。 */
  options: Segment[];
  /** 受控选中下标；传了即受控，不传走内部状态。 */
  value?: number;
  /** 非受控初始选中下标，默认 0。 */
  defaultValue?: number;
  /** 选中变化回调，参数为新下标。 */
  onChange?: (index: number) => void;
  /** 尺寸档（Sketch iOS 27 读数）：large 高 48，small 高 32。默认 small。 */
  size?: "large" | "small";
  /** 是否整体禁用。 */
  disabled?: boolean;
  /** 附加 className。 */
  className?: string;
  /** 附加内联样式。 */
  style?: CSSProperties;
}

/**
 * SegmentedControl — iOS 27 分段控件（UISegmentedControl）。
 * Sketch 读数：Large 高 48、Small 高 32、pad 2、段间距 4、
 * 底 Fills/Tertiary；选中段白胶囊（Dark 白@0.27）阴影 0 2 20 黑@0.06；
 * 文字 Medium 13.333/18 kern -0.4 Labels/Primary，选中 Semibold。
 * 段状态对应 kit 1 - Unselected / 5 - Selected / 3 - Touch（:active）/ 4 - Disabled。
 */
export function SegmentedControl({
  options,
  value,
  defaultValue = 0,
  onChange,
  size = "small",
  disabled = false,
  className,
  style,
}: SegmentedControlProps) {
  const [internal, setInternal] = useState(defaultValue);
  const current = value ?? internal;
  const count = options.length;

  const select = (index: number) => {
    if (disabled || index < 0 || index >= count) return;
    if (value === undefined) setInternal(index);
    if (index !== current) onChange?.(index);
  };

  const classes = [
    "ad-segmented",
    size === "large" ? "ad-segmented--large" : "",
    disabled ? "ad-segmented--disabled" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  const thumbStyle: CSSProperties = {
    // 轨道 pad 2 + 段间距 4（kit Small/Large 母版）。
    width: `calc((100% - 4px - ${(count - 1) * 4}px) / ${count})`,
    transform: `translateX(calc(${current} * (100% + 4px)))`,
  };

  return (
    <div className={classes} style={style}>
      <span className="ad-segmented__thumb" style={thumbStyle} />
      {options.map((segment, index) => {
        const selected = index === current;
        const segmentClasses = [
          "ad-segmented__segment",
          selected ? "ad-segmented__segment--selected" : "",
        ]
          .filter(Boolean)
          .join(" ");
        return (
          <button
            key={`${segment.label}-${index}`}
            type="button"
            disabled={disabled}
            className={segmentClasses}
            onClick={() => select(index)}
          >
            {segment.icon !== undefined && segment.icon !== null ? (
              <span className="ad-segmented__icon">
                {segment.icon}
              </span>
            ) : null}
            <span className="ad-segmented__label">{segment.label}</span>
          </button>
        );
      })}
    </div>
  );
}
