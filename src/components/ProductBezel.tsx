import type { CSSProperties, ReactNode } from "react";
import "./ProductBezel.css";

/** 机身颜色，对应 kit Product Bezels 页 iPhone 18 Pro 的四种配色。 */
export type ProductBezelColor = "silver" | "black" | "glacier" | "burgundy";

/** 设备形态，宽高比逐字取 kit Product Bezels 母版帧尺寸。 */
export type ProductBezelVariant =
  | "iPhone18Pro" | "iPhone18ProMax" | "iPhoneAir"
  | "iPhoneDuoInnerPortrait" | "iPhoneDuoInnerLandscape"
  | "iPhoneDuoOuterPortrait" | "iPhoneDuoOuterLandscape"
  | "iPadMiniLandscape" | "iPadPro11Landscape" | "iPadPro13Landscape";

export interface ProductBezelProps {
  /** 设备形态，默认 iPhone18Pro（402×874）。 */
  variant?: ProductBezelVariant;
  /** 屏幕内容，填满屏幕区；不传为白屏。 */
  children?: ReactNode;
  /** 机身颜色，默认 silver。 */
  color?: ProductBezelColor;
  /** 是否显示灵动岛，默认 true。 */
  dynamicIsland?: boolean;
  /** 是否显示底部 Home Indicator，默认 true。 */
  homeIndicator?: boolean;
  /** 附加 className。 */
  className?: string;
  /** 附加内联样式，如 maxWidth 控制整体大小。 */
  style?: CSSProperties;
}

/**
 * ProductBezel — iOS 27 Product Bezels 页 iPhone 18 Pro Portrait 读数。
 * kit 里该组件是位图（450×920，相对屏幕符号 402×874 偏移 -24/-23，
 * 即机身四边各伸出约 24/23）；本包不含 Apple 位图素材，改为 CSS
 * 按同一比例绘制：外框宽高比 450:920，屏幕区左右内缩 24/450、
 * 上下内缩 23/920，随容器等比缩放。圆角、金属渐变、侧键与灵动岛
 * 尺寸位图 JSON 未给出，为目测近似。
 */
export function ProductBezel({
  variant = "iPhone18Pro",
  children,
  color = "silver",
  dynamicIsland = true,
  homeIndicator = true,
  className,
  style,
}: ProductBezelProps) {
  const classes = ["ad-productbezel", `ad-productbezel--${variant}`, `ad-productbezel--${color}`, className ?? ""]
    .filter(Boolean)
    .join(" ");
  return (
    <div className={classes} style={style}>
      <div className="ad-productbezel__frame">
        <span className="ad-productbezel__button ad-productbezel__button--action" />
        <span className="ad-productbezel__button ad-productbezel__button--volume-up" />
        <span className="ad-productbezel__button ad-productbezel__button--volume-down" />
        <span className="ad-productbezel__button ad-productbezel__button--power" />
        <div className="ad-productbezel__screen">
          {children}
          {dynamicIsland && <span className="ad-productbezel__island" />}
          {homeIndicator && <span className="ad-productbezel__home" />}
        </div>
      </div>
    </div>
  );
}
