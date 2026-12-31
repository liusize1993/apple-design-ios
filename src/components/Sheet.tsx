/** Sheet 底部弹窗：拖拽吸附 detents，下拉关闭，函数式 showSheet 优先。 */
/**
 * Sheet — iOS 27 sheet (UISheetPresentationController).
 * Large detent: full width, 38pt top corners, 62pt top strip, white.
 * Medium detent: inset 8pt, radius 34 all corners, Liquid Glass.
 * Inspector detent: inset 8pt, radius 34, 460 high, white 70% glass.
 * Grabber 60x4 at y=5; the 70pt top toolbar carries 44x44 leading
 * and trailing circle actions at x=16. Dragging snaps between
 * detents; dragging down past the smallest detent dismisses.
 */
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import "./Sheet.css";

/** Sheet 退出动画时长（ms）：照 Konsta UI（MIT）浮层 duration-400 口径。 */
export const SHEET_EXIT_MS = 400;

/** 是否要求减少动态效果（此时退出动画直接跳过）。 */
function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Resting height of a {@link Sheet}. */
export type SheetDetent = "inspector" | "medium" | "large";

/** Props for {@link Sheet}. */
export interface SheetProps {
  /** Whether the sheet is presented. */
  open: boolean;
  /** Called when the sheet should dismiss (Esc, scrim, drag down). */
  onClose: () => void;
  /** 停靠高度组：数组为允许高度，对象形式带 initial 初始高度。默认 `["large"]`。 */
  detents?: SheetDetent[] | { values: SheetDetent[]; initial?: SheetDetent };
  /** Optional centered title, 17 semibold, in the grabber bar. */
  title?: ReactNode;
  /** 工具栏动作组：leading / trailing 44x44 圆形动作。 */
  actions?: { leading?: ReactNode; trailing?: ReactNode };
  /** Sheet content; scrolls when it exceeds the detent height. */
  children?: ReactNode;
  /** Pinned action area below the scrolling content. */
  footer?: ReactNode;
  /** Whether tapping the dimmed scrim dismisses. Default `true`. */
  maskClosable?: boolean;
  /** 外框组：grabber 抓手条、closeButton 默认关闭圆钮，默认都显示。 */
  chrome?: { grabber?: boolean; closeButton?: boolean };
  /** Extra class on the sheet card. */
  className?: string;
  /** Portal target. Default `document.body`. */
  container?: HTMLElement | null;
  /** `auto` (default): bottom sheet, centered dialog at >=768px. `sheet`: always bottom sheet. */
  variant?: "auto" | "sheet";
}

/** Height in px for a detent at the current viewport size. */
function detentHeight(detent: SheetDetent): number {
  // Visible height, not dvh: embedded webviews can report a taller
  // viewport than what is on screen, clipping the sheet bottom.
  const vh = Math.min(
    window.innerHeight,
    document.documentElement.clientHeight || window.innerHeight,
    window.visualViewport?.height ?? window.innerHeight,
  );
  // Kit: inspector 460, medium 451/874, large leaves a 62pt top strip.
  return detent === "inspector" ? 460 : detent === "medium" ? vh * 0.516 : vh - 62;
}

/** Bottom sheet presented in a portal on `document.body`. */
export function Sheet({
  open,
  onClose,
  detents = ["large"],
  title,
  actions,
  children,
  footer,
  maskClosable = true,
  chrome,
  className,
  container,
  variant = "auto",
}: SheetProps) {
  const leadingAction = actions?.leading;
  const trailingAction = actions?.trailing;
  const showGrabber = chrome?.grabber ?? true;
  const showCloseButton = chrome?.closeButton ?? true;
  const detentValues = Array.isArray(detents) ? detents : detents.values;
  const initialDetent = Array.isArray(detents) ? undefined : detents.initial;
  const order: SheetDetent[] = ["inspector", "medium", "large"];
  const sorted = [...detentValues].sort(
    (a, b) => order.indexOf(a) - order.indexOf(b),
  );
  const start: SheetDetent =
    initialDetent && sorted.includes(initialDetent)
      ? initialDetent
      : sorted[sorted.length - 1];

  const [detent, setDetent] = useState<SheetDetent>(start);
  /** Live height while dragging; null when resting on a detent. */
  const [dragHeight, setDragHeight] = useState<number | null>(null);
  /** Content scrolled away from the top: toolbar hairline shows. */
  const [scrolled, setScrolled] = useState(false);
  /** More content below the fold: footer hairline shows. */
  const [moreBelow, setMoreBelow] = useState(false);
  const drag = useRef<{ startY: number; startHeight: number } | null>(null);
  /* 键盘避让：visualViewport 底部遮挡高度，局部状态只影响本 Sheet。 */
  const [keyboardInset, setKeyboardInset] = useState(0);
  // 退出保留挂载：open 变 false 后先播 400ms 下滑+遮罩淡出再卸载；
  // 退出中重开取消卸载计时。
  const [rendered, setRendered] = useState(open);
  const exiting = rendered && !open;
  useEffect(() => {
    if (open) {
      setRendered(true);
      return;
    }
    if (!rendered) return;
    const timer = setTimeout(
      () => setRendered(false),
      prefersReducedMotion() ? 0 : SHEET_EXIT_MS,
    );
    return () => clearTimeout(timer);
    // rendered 只作门闩，不参与依赖重跑。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const vv = window.visualViewport;
    if (!vv) return;
    const update = () =>
      setKeyboardInset(Math.max(0, window.innerHeight - vv.height - vv.offsetTop));
    update();
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
      setKeyboardInset(0);
    };
  }, [open]);

  // Reset to the initial detent each time the sheet is presented.
  useEffect(() => {
    if (open) {
      setDetent(start);
      setDragHeight(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const onGrabberDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      // 工具栏按钮/链接/输入框上按下不启动拖拽、不抢指针捕获，
      // 否则捕获到抓手区后按钮 click 可能收不到、点不动。
      if (
        (e.target as Element).closest(
          "button, a, input, select, textarea",
        )
      ) {
        return;
      }
      drag.current = {
        startY: e.clientY,
        startHeight: detentHeight(detent),
      };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    [detent],
  );

  const onGrabberMove = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const dy = e.clientY - drag.current.startY;
    const max = detentHeight("large");
    setDragHeight(
      Math.min(max, Math.max(0, drag.current.startHeight - dy)),
    );
  }, []);

  const onGrabberUp = useCallback(() => {
    if (!drag.current || dragHeight == null) {
      drag.current = null;
      return;
    }
    drag.current = null;
    const smallest = detentHeight(sorted[0]);
    // Dragged well below the smallest detent: dismiss.
    if (dragHeight < smallest - 110) {
      setDragHeight(null);
      onClose();
      return;
    }
    // Otherwise snap to the nearest detent.
    const nearest = sorted.reduce((best, d) =>
      Math.abs(detentHeight(d) - dragHeight) <
      Math.abs(detentHeight(best) - dragHeight)
        ? d
        : best,
    );
    setDetent(nearest);
    setDragHeight(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dragHeight, onClose, sorted.join(",")]);

  if (!rendered) return null;

  // Percent of the fixed scrim = percent of the visible area.
  const height =
    dragHeight != null
      ? `${dragHeight}px`
      : detent === "inspector"
        ? "460px"
        : detent === "medium"
          ? "51.6%"
          : "calc(100% - 62px)";

  return createPortal(
    <div
      className={`ad-sheet-scrim${exiting ? " ad-sheet-scrim-closed" : ""}${container ? " ad-sheet-scrim--contained" : ""}${variant === "sheet" ? " ad-sheet-scrim--sheet" : ""}`}
      style={keyboardInset > 0 ? { paddingBottom: keyboardInset } : undefined}
      onClick={open && maskClosable ? onClose : undefined}
    >
      <div
        className={`ad-sheet${exiting ? " ad-sheet-closed" : ""}${detent === "medium" ? " ad-sheet--medium" : ""}${detent === "inspector" ? " ad-sheet--inspector" : ""}${footer != null ? " ad-sheet--has-footer" : ""}${scrolled ? " ad-sheet--scrolled" : ""}${moreBelow ? " ad-sheet--more-below" : ""}${className ? ` ${className}` : ""}`}
        style={{
          height,
          transition:
            dragHeight != null
              ? "none"
              : "height 0.38s cubic-bezier(0.32, 0.72, 0.35, 1)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`ad-sheet-grabber-zone${title != null || leadingAction != null || trailingAction != null || showCloseButton ? " ad-sheet-grabber-zone--toolbar" : ""}`}
          onPointerDown={onGrabberDown}
          onPointerMove={onGrabberMove}
          onPointerUp={onGrabberUp}
          onPointerCancel={onGrabberUp}
        >
          {showGrabber && <div className="ad-sheet-grabber" />}
          {(leadingAction != null || showCloseButton) && (
            <div className="ad-sheet-toolbar-action ad-sheet-toolbar-action--leading" onPointerDown={(e) => e.stopPropagation()}>
              {leadingAction ?? (
                <button
                  type="button"
                  className="ad-sheet-action"
                  onClick={onClose}
                >
                  <svg viewBox="0 0 23 22">
                    <path
                      d="M6.5 5.5l10 11m0-11l-10 11"
                      stroke="currentColor"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                      fill="none"
                    />
                  </svg>
                </button>
              )}
            </div>
          )}
          {title != null && <div className="ad-sheet-title">{title}</div>}
          {trailingAction != null && (
            <div className="ad-sheet-toolbar-action ad-sheet-toolbar-action--trailing" onPointerDown={(e) => e.stopPropagation()}>
              {trailingAction}
            </div>
          )}
        </div>
        <div
          className="ad-sheet-content"
          onScroll={(e) => {
            const el = e.currentTarget;
            setScrolled(el.scrollTop > 0);
            setMoreBelow(el.scrollTop + el.clientHeight < el.scrollHeight - 1);
          }}
        >
          {children}
        </div>
        {footer != null && <div className="ad-sheet-footer">{footer}</div>}
      </div>
    </div>,
    container ?? document.body,
  );
}
