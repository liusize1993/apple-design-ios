/** Actions 操作表：函数式 showActions 优先，结果 {action, reason}。 */
/**
 * Actions — iOS 27 action sheet (UIAlertController .actions).
 * One Liquid Glass card (radius 34, padding 14) with left-aligned
 * title/message and 48pt capsule action rows at 58 pitch; Cancel is a
 * plain secondary row in the same card, as in the kit symbol.
 */
import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import "./Actions.css";

/** Actions 退出动画时长（ms）：照 Konsta UI（MIT）浮层 duration-300 口径。 */
export const ACTIONS_EXIT_MS = 300;

/** 是否要求减少动态效果（此时退出动画直接跳过）。 */
function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Semantic role of an actions action. */
export type ActionsActionRole = "default" | "cancel" | "destructive";

/** One row in an {@link Actions}. */
export interface ActionsAction {
  /** Row title. */
  label: string;
  /**
   * `cancel` renders last as a secondary row (first one wins);
   * `destructive` renders red text. Default `default`.
   */
  role?: ActionsActionRole;
  /** Preferred action: semibold. */
  preferred?: boolean;
  /** Called on tap, before the sheet closes. */
  onClick?: () => void;
}

/** Props for {@link Actions}. */
export interface ActionsProps {
  /** Whether the action sheet is presented. */
  open: boolean;
  /** Optional header title, 17 semibold, left. */
  title?: ReactNode;
  /** Optional header message, 15 regular, left. */
  message?: ReactNode;
  /** Rows; the `cancel`-role action renders in the separate card below. */
  actions: ActionsAction[];
  /** Called when the sheet should dismiss (action tap, Esc, scrim). */
  onClose: () => void;
  /** Whether tapping the dimmed scrim dismisses. Default `true`. */
  maskClosable?: boolean;
  /** Extra class on the container. */
  className?: string;
  /**
   * Portal target. Default `document.body`. The imperative show*
   * functions pass their mount slot so appearance attributes and
   * stacking order inherit into the portal.
   */
  container?: HTMLElement | null;
}

/** Bottom action sheet presented in a portal on `document.body`. */
export function Actions({
  open,
  title,
  message,
  actions,
  onClose,
  maskClosable = true,
  className,
  container,
}: ActionsProps) {
  // 退出保留挂载：open 变 false 后先播 300ms 下滑+遮罩淡出再卸载，
  // 与 Dialog 的 rendered 模式同口径；退出中重开取消卸载计时。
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
      prefersReducedMotion() ? 0 : ACTIONS_EXIT_MS,
    );
    return () => clearTimeout(timer);
    // rendered 只作门闩，不参与依赖重跑。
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

  if (!rendered) return null;

  const cancel = actions.find((a) => a.role === "cancel");
  const rows = actions.filter((a) => a !== cancel);

  const tap = (action: ActionsAction) => () => {
    action.onClick?.();
    onClose();
  };

  return createPortal(
    <div
      className={`ad-actionsheet-scrim${exiting ? " ad-actionsheet-scrim-closed" : ""}`}
      onClick={open && maskClosable ? onClose : undefined}
    >
      <div
        className={`ad-actionsheet${exiting ? " ad-actionsheet-closed" : ""}${className ? ` ${className}` : ""}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ad-actionsheet-card ad-glass">
          {(title != null || message != null) && (
            <div className="ad-actionsheet-header">
              {title != null && (
                <div className="ad-actionsheet-title">{title}</div>
              )}
              {message != null && (
                <div className="ad-actionsheet-message">{message}</div>
              )}
            </div>
          )}
          {[...rows, ...(cancel ? [cancel] : [])].map((action, i) => (
            <button
              key={i}
              type="button"
              className={[
                "ad-actionsheet-row",
                action.role === "destructive"
                  ? "ad-actionsheet-row-destructive"
                  : "",
                action.preferred && action.role !== "destructive"
                  ? "ad-actionsheet-row-emphasis"
                  : "",
                action.role === "cancel" ? "ad-actionsheet-cancel" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={tap(action)}
            >
              {action.label}
            </button>
          ))}
        </div>
      </div>
    </div>,
    container ?? document.body,
  );
}
