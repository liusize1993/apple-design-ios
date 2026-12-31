import type { CSSProperties } from "react";
import "./Progressbar.css";

/** 菊花尺寸档（kit 母版名）：small 14 / regular 20 / large 35。 */
export type ProgressbarSize = "small" | "regular" | "large";

/** 尺寸档到直径 px 的映射（kit 母版帧）。 */
const SIZE_PX: Record<ProgressbarSize, number> = {
  small: 14,
  regular: 20,
  large: 35,
};

export interface ProgressbarProps {
  /** 形态："linear" 线性进度条 / "circular" 菊花转圈。 */
  variant: "linear" | "circular";
  /**
   * linear 的进度 0–1；不传为不定态（动画条）。
   * circular 忽略此值（恒为不定态）。
   */
  value?: number;
  /** circular 尺寸档，默认 "regular"（20）。linear 忽略。 */
  size?: ProgressbarSize;
  /** 填充/辐条颜色；linear 默认系统蓝，circular 默认 secondary-label。 */
  tint?: string;
  /** circular 下方文字（kit Indeterminate Spinner with Label 402×62，如 "Loading..."）；linear 忽略。 */
  label?: string;
  /** 附加 className。 */
  className?: string;
  /** 附加内联样式。 */
  style?: CSSProperties;
}

/** 菊花 8 根辐条（kit 读数）：辐条尺寸随档位，透明度绕圈递增。 */
const SPOKE_OPACITY = [1, 0.15, 0.27, 0.39, 0.51, 0.63, 0.75, 0.87];

function SpinnerSpokes({ size }: { size: number }) {
  // 各档辐条 w×l 占直径比例：Small 14 为 2×4，Regular 20 为 2.67×6.67，Large 35 为 5×13。
  const tier =
    size <= 14
      ? { w: 2 / 14, l: 4 / 14 }
      : size >= 35
        ? { w: 5 / 35, l: 13 / 35 }
        : { w: 2.67 / 20, l: 6.67 / 20 };
  const w = tier.w * 100;
  const l = tier.l * 100;
  return (
    <>
      {SPOKE_OPACITY.map((opacity, i) => (
        <rect
          key={i}
          x={50 - w / 2}
          y={0}
          width={w}
          height={l}
          rx={w / 2}
          fill="currentColor"
          opacity={opacity}
          transform={`rotate(${i * 45} 50 50)`}
        />
      ))}
    </>
  );
}

/**
 * Progressbar — iOS 27 进度指示（Sketch 读数）。
 * linear：高 4 胶囊轨道 Fills/Primary + tint 填充，value 0–1，
 * 不传 value 为不定态滑动动画条。
 * circular：8 根辐条菊花，steps(8) 步进旋转，
 * size 档 small 14 / regular 20（默认）/ large 35；label 时为 kit
 * Spinner with Label 形态（高 62，菊花在上、文字在下）。
 */
export function Progressbar({
  variant,
  value,
  size = "regular",
  tint,
  label,
  className,
  style,
}: ProgressbarProps) {
  if (variant === "circular") {
    const px = SIZE_PX[size];
    const classes = [
      "ad-progress",
      "ad-progress--circular",
      label != null ? "ad-progress--with-label" : "",
      className ?? "",
    ]
      .filter(Boolean)
      .join(" ");
    return (
      <span className={classes} style={{ color: tint, ...style }}>
        <svg
          className="ad-progress__spinner"
          viewBox="0 0 100 100"
          width={px}
          height={px}
        >
          <SpinnerSpokes size={px} />
        </svg>
        {label != null && <span className="ad-progress__label">{label}</span>}
      </span>
    );
  }

  /* NaN 按不定态处理，避免宽度算出 NaN% 把填充条弄没。 */
  const indeterminate = value === undefined || Number.isNaN(value);
  const clamped = indeterminate ? 0 : Math.min(1, Math.max(0, value as number));
  const classes = [
    "ad-progress",
    "ad-progress--linear",
    indeterminate ? "ad-progress--indeterminate" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  const mergedStyle: CSSProperties = {
    ...(tint ? ({ "--ad-progress-tint": tint } as CSSProperties) : null),
    ...style,
  };

  return (
    <div className={classes} style={mergedStyle}>
      <div
        className="ad-progress__fill"
        style={indeterminate ? undefined : { width: `${clamped * 100}%` }}
      />
    </div>
  );
}
