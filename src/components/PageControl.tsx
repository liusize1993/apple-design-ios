import type { CSSProperties } from "react";
import "./PageControl.css";

export interface PageControlProps {
  /** 总页数；≤1 时不渲染（与 iOS 一致）。 */
  count: number;
  /** 当前页下标（0 起），受控。 */
  value: number;
  /** 点击圆点回调，参数为目标页下标；不传则圆点不可点（纯指示）。 */
  onChange?: (index: number) => void;
  /** 当前点颜色，默认 label 色。 */
  tint?: string;
  /** 显示 kit Background 变体的 Ultrathin 胶囊底（高 24、r12）。 */
  background?: boolean;
  /** 无障碍标签。 */
  "aria-label"?: string;
  /** 附加 className。 */
  className?: string;
  /** 附加内联样式。 */
  style?: CSSProperties;
}

/**
 * PageControl — iOS 27 页面指示器（UIPageControl，Sketch 读数）。
 * 高 44、点 8、中心距 20，当前点 Labels/Primary（或 tint），
 * 其余 Labels/Tertiary；background 显示高 24 r12 Ultrathin 胶囊；
 * 超过 9 页时只显示 9 点窗口，边缘点缩为 6/4。可点击跳页。
 */
export function PageControl({
  count,
  value,
  onChange,
  tint,
  background = false,
  className,
  style,
  ...rest
}: PageControlProps) {
  if (count <= 1) return null;

  const classes = [
    "ad-page-control",
    background ? "ad-page-control--background" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  // Kit 8+ masters show a 9-dot window; edge dots shrink to 6/4
  // on the side where more pages exist beyond the window.
  const windowSize = Math.min(count, 9);
  const start = Math.min(
    Math.max(value - Math.floor(windowSize / 2), 0),
    count - windowSize,
  );
  const visible = Array.from({ length: windowSize }, (_, i) => start + i);

  const mergedStyle: CSSProperties = {
    ...(tint ? ({ "--ad-page-control-tint": tint } as CSSProperties) : null),
    ...style,
  };

  return (
    <div
      className={classes}
      style={mergedStyle}
      role="tablist"
      aria-label={rest["aria-label"]}
    >
      {visible.map((index, position) => {
        const current = index === value;
        const fromStart = position;
        const fromEnd = windowSize - 1 - position;
        const pip =
          count > 9 && start > 0 && fromStart === 0
            ? 4
            : count > 9 && start > 0 && fromStart === 1
              ? 6
              : count > 9 && start + windowSize < count && fromEnd === 0
                ? 4
                : count > 9 && start + windowSize < count && fromEnd === 1
                  ? 6
                  : 8;
        const dotClasses = [
          "ad-page-control__dot",
          current ? "ad-page-control__dot--current" : "",
          pip !== 8 ? `ad-page-control__dot--small ad-page-control__dot--pip-${pip}` : "",
        ]
          .filter(Boolean)
          .join(" ");
        return (
          <button
            key={index}
            type="button"
            role="tab"
            aria-selected={current}
            aria-label={`Page ${index + 1} of ${count}`}
            className={dotClasses}
            disabled={!onChange}
            onClick={() => onChange?.(index)}
          >
            <span className="ad-page-control__pip" aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}
