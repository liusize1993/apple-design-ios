/**
 * Toast — 底部胶囊轻提示（AI Studio 段 B 产出，集成时修复截取损坏）。
 * 苹果套件无此组件，量值为非 kit 取值：底部 24 + 安全区、最小高 44、
 * 15px 中粗、玻璃材质走 :root 变量。函数式 toast() 见 overlay/show。
 */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import "./Toast.css";

/** Toast 退出动画时长（ms）：照 Konsta UI（MIT）浮层 duration 口径。 */
export const TOAST_EXIT_MS = 300;

/** 是否要求减少动态效果（此时退出动画直接跳过）。 */
function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** 默认自动关闭时长 2500ms（非 kit 取值）。 */
const DEFAULT_DURATION_MS = 2500;

/** Toast 属性。 */
export interface ToastProps {
  /** 是否显示。 */
  open: boolean;
  /** 提示内容。 */
  children: ReactNode;
  /** 自动关闭毫秒，0 表示不自动关。默认 2500。 */
  duration?: number;
  /** 左侧图标槽位。 */
  icon?: ReactNode;
  /** 视觉样式：default 玻璃胶囊，destructive 红字浅红底。 */
  variant?: "default" | "destructive";
  /** 关闭回调（到时自动关时触发）。 */
  onClose?: () => void;
  /** Portal 目标，默认 document.body。 */
  container?: HTMLElement | null;
  /** 附加 className，只落在根元素。 */
  className?: string;
  /** 附加内联样式，只落在根元素。 */
  style?: CSSProperties;
}

/** 声明式 Toast；日常优先用函数式 toast()。 */
export function Toast({
  open,
  children,
  duration = DEFAULT_DURATION_MS,
  icon,
  variant = "default",
  onClose,
  container,
  className,
  style,
}: ToastProps) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  // 退出保留挂载：open 变 false 后先播退出动画再卸载；重开取消计时。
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
      prefersReducedMotion() ? 0 : TOAST_EXIT_MS,
    );
    return () => clearTimeout(timer);
    // rendered 只作门闩，不参与依赖重跑。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open || duration <= 0) return;
    const timerId = window.setTimeout(() => onCloseRef.current?.(), duration);
    return () => window.clearTimeout(timerId);
  }, [open, duration]);

  if (!rendered || typeof document === "undefined") return null;

  const classes = [
    "ad-toast",
    exiting ? "ad-toast-closed" : "",
    variant === "destructive" ? "ad-toast--destructive" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return createPortal(
    <div className={classes} style={style}>
      <div className="ad-toast__pill ad-glass">
        {icon ? <span className="ad-toast__icon">{icon}</span> : null}
        <span className="ad-toast__text">{children}</span>
      </div>
    </div>,
    container ?? document.body,
  );
}
