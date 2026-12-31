/** Popover 气泡弹窗：锚点定位，函数式 showPopover 优先。 */
/**
 * Popover — iOS 27 popover (UIPopoverPresentationController, iPad).
 * Material-thick card, radius 13, with a 56x13 cartouche arrow at the
 * anchor. Anchor it with a `trigger` element (self-managed open state)
 * or control it with `open` + `anchorRect`. Flips above the anchor when
 * there is not enough room below.
 */
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import "./Popover.css";

/** Popover 退出动画时长（ms）：照 Framework7 iOS popover out 300ms（进 400ms）。 */
export const POPOVER_EXIT_MS = 300;

/** 是否要求减少动态效果（此时进出动画直接跳过）。 */
function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Viewport rect the popover anchors to (e.g. from `getBoundingClientRect`). */
export interface PopoverAnchorRect {
  top: number;
  left: number;
  bottom: number;
  right: number;
  width: number;
  height: number;
}

/** 箭头位置，逐字对应 kit Popovers 12 个母版（Bottom/Top/Leading/Trailing × Leading/Middle/Trailing 或 Top/Middle/Bottom）；auto 按空间翻转。 */
export type PopoverVariant =
  | "auto"
  | "bottomLeading" | "bottomMiddle" | "bottomTrailing"
  | "topLeading" | "topMiddle" | "topTrailing"
  | "leadingTop" | "leadingMiddle" | "leadingBottom"
  | "trailingTop" | "trailingMiddle" | "trailingBottom";

/** Props for {@link Popover}. */
export interface PopoverProps {
  /** Popover content. */
  children?: ReactNode;
  /**
   * Trigger element; tapping it toggles the popover anchored to it.
   * When given, the popover manages its own open state unless `open` is set.
   */
  trigger?: ReactNode;
  /** Controlled open state. Omit to let `trigger` manage it. */
  open?: boolean;
  /** Called when the popover should close (Esc, outside tap). */
  onClose?: () => void;
  /** Anchor rect for controlled use without a trigger. */
  anchorRect?: PopoverAnchorRect;
  /** 活锚点元素：滚动/缩放时实时读其矩形跟随（优先于 anchorRect）。 */
  anchorElement?: Element | null;
  /** Card width. Default 320. */
  width?: number;
  /** 箭头位置形态，默认 auto。 */
  variant?: PopoverVariant;
  /** Whether tapping outside dismisses. Default `true`. */
  maskClosable?: boolean;
  /** Extra class on the card. */
  className?: string;
  /**
   * Portal target. Default `document.body`. The imperative show*
   * functions pass their mount slot so appearance attributes and
   * stacking order inherit into the portal.
   */
  container?: HTMLElement | null;
}

interface Placement {
  top: number;
  left: number;
  /** Arrow center offset from the card's left edge. */
  arrowLeft: number;
  /** Arrow center offset from the card's top edge（左右侧箭头用）。 */
  arrowTop: number;
  above: boolean;
  side: "bottom" | "top" | "leading" | "trailing";
}

/** Anchored popover presented in a portal on `document.body`. */
export function Popover({
  children,
  trigger,
  open: openProp,
  onClose,
  anchorRect,
  anchorElement,
  width: widthProp = 320,
  variant = "auto",
  maskClosable = true,
  className,
  container,
}: PopoverProps) {
  const [openState, setOpenState] = useState(false);
  // Responsive: never wider than the viewport minus 8pt margins.
  const width =
    typeof window !== "undefined"
      ? Math.min(widthProp, Math.max(160, window.innerWidth - 16))
      : widthProp;
  const open = openProp ?? openState;
  const triggerRef = useRef<HTMLSpanElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [placement, setPlacement] = useState<Placement | null>(null);
  // 动画阶段：照 Konsta UI（MIT）/Framework7 iOS Popover——关闭态 scale(0)，
  // 进 400ms cubic-bezier(0,1,0.2,1.05)，出 300ms。rendered 控挂载，entered 控关闭态。
  const [rendered, setRendered] = useState(open);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    if (open) {
      setRendered(true);
      return;
    }
    if (!rendered) return;
    setEntered(false);
    const timer = setTimeout(
      () => {
        setRendered(false);
        setPlacement(null);
      },
      prefersReducedMotion() ? 0 : POPOVER_EXIT_MS,
    );
    return () => clearTimeout(timer);
    // rendered 只作门闩。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open || !placement) return;
    // 先强制回流让关闭态（scale 0、原点在箭头尖）真正生效，
    // 再 rAF 翻打开态，否则翻转在首帧绘制前、transition 不跑。
    void cardRef.current?.offsetHeight;
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      void cardRef.current?.offsetHeight;
      inner = requestAnimationFrame(() => setEntered(true));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [open, placement]);

  const close = useCallback(() => {
    setOpenState(false);
    onClose?.();
  }, [onClose]);

  const measure = useCallback(() => {
    const rect =
      anchorElement?.getBoundingClientRect() ??
      anchorRect ??
      triggerRef.current?.getBoundingClientRect() ??
      null;
    if (!rect) return;
    const cardHeight = cardRef.current?.offsetHeight ?? 200;
    const anchorCenterX = rect.left + rect.width / 2;
    const anchorCenterY = rect.top + rect.height / 2;
    const clampX = (x: number) =>
      Math.max(8, Math.min(x, window.innerWidth - width - 8));
    const clampY = (y: number) =>
      Math.max(8, Math.min(y, window.innerHeight - cardHeight - 8));
    if (variant !== "auto") {
      const side = variant.startsWith("bottom")
        ? "bottom"
        : variant.startsWith("top")
          ? "top"
          : variant.startsWith("leading")
            ? "leading"
            : "trailing";
      const align = variant.replace(/^(bottom|top|leading|trailing)/, "").toLowerCase();
      let top = 0;
      let left = 0;
      if (side === "bottom" || side === "top") {
        top = side === "bottom" ? rect.bottom + 14 : rect.top - 14 - cardHeight;
        left = clampX(
          align === "leading"
            ? rect.left
            : align === "trailing"
              ? rect.right - width
              : anchorCenterX - width / 2,
        );
      } else {
        left = side === "leading" ? rect.left - 14 - width : rect.right + 14;
        left = clampX(left);
        top = clampY(
          align === "top"
            ? rect.top
            : align === "bottom"
              ? rect.bottom - cardHeight
              : anchorCenterY - cardHeight / 2,
        );
      }
      setPlacement({
        top: clampY(top),
        left,
        arrowLeft: Math.max(24, Math.min(anchorCenterX - left, width - 24)),
        arrowTop: Math.max(24, Math.min(anchorCenterY - clampY(top), cardHeight - 24)),
        above: side === "top",
        side,
      });
      return;
    }
    const above =
      rect.bottom + 14 + cardHeight > window.innerHeight &&
      rect.top > cardHeight + 14;
    const left = clampX(anchorCenterX - width / 2);
    setPlacement({
      top: above ? rect.top - 14 - cardHeight : rect.bottom + 14,
      left,
      arrowLeft: Math.max(24, Math.min(anchorCenterX - left, width - 24)),
      arrowTop: 0,
      above,
      side: above ? "top" : "bottom",
    });
  }, [anchorRect, anchorElement, width, variant]);

  useEffect(() => {
    if (!open) return;
    measure();
    // Re-measure once the card has real height (first paint estimate).
    const raf = requestAnimationFrame(measure);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [open, measure, close]);

  return (
    <>
      {trigger != null && (
        <span
          ref={triggerRef}
          className="ad-popover-trigger"
          onClick={() => (open ? close() : setOpenState(true))}
        >
          {trigger}
        </span>
      )}
      {rendered &&
        createPortal(
          <div
            className={`ad-popover-scrim${entered ? "" : " ad-popover-scrim-closed"}`}
            onClick={open && maskClosable ? close : undefined}
          >
            <div
              ref={cardRef}
              className={`ad-popover ad-glass${placement ? ` ad-popover--side-${placement.side}` : ""}${placement?.above ? " ad-popover-above" : ""}${entered ? "" : " ad-popover-closed"}${className ? ` ${className}` : ""}`}
              style={
                placement
                  ? {
                      top: placement.top,
                      left: placement.left,
                      width,
                      // 缩放原点在箭头尖，照 Framework7 按箭头边定 origin。
                      transformOrigin:
                        placement.side === "bottom"
                          ? `${placement.arrowLeft}px -13px`
                          : placement.side === "top"
                            ? `${placement.arrowLeft}px calc(100% + 13px)`
                            : placement.side === "leading"
                              ? `calc(100% + 13px) ${placement.arrowTop}px`
                              : `-13px ${placement.arrowTop}px`,
                    }
                  : // 首帧测量：隐藏渲染拿真实高度，避免估算高度跳位。
                    { top: 0, left: 0, width, visibility: "hidden" }
              }
              onClick={(e) => e.stopPropagation()}
            >
              {placement && (
                <div
                  className="ad-popover-arrow"
                  style={placement.side === "leading" || placement.side === "trailing" ? { top: placement.arrowTop } : { left: placement.arrowLeft }}
                />
              )}
              <div className="ad-popover-content">{children}</div>
            </div>
          </div>,
          container ?? document.body,
        )}
    </>
  );
}
