/** ActionSheet 操作表：函数式 showActionSheet 优先，结果 {action, reason}。 */
/**
 * ActionSheet — iOS 27 action sheet (UIAlertController .actionSheet).
 * One Liquid Glass card (radius 34, padding 14) with left-aligned
 * title/message and 48pt capsule action rows at 58 pitch; Cancel is a
 * plain secondary row in the same card, as in the kit symbol.
 */
import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import "./ActionSheet.css";

/** Semantic role of an action-sheet action. */
export type ActionSheetActionRole = "default" | "cancel" | "destructive";

/** One row in an {@link ActionSheet}. */
export interface ActionSheetAction {
  /** Row title. */
  label: string;
  /**
   * `cancel` renders last as a secondary row (first one wins);
   * `destructive` renders red text. Default `default`.
   */
  role?: ActionSheetActionRole;
  /** Preferred action: semibold. */
  preferred?: boolean;
  /** Called on tap, before the sheet closes. */
  onClick?: () => void;
}

/** Props for {@link ActionSheet}. */
export interface ActionSheetProps {
  /** Whether the action sheet is presented. */
  open: boolean;
  /** Optional header title, 17 semibold, left. */
  title?: ReactNode;
  /** Optional header message, 15 regular, left. */
  message?: ReactNode;
  /** Rows; the `cancel`-role action renders in the separate card below. */
  actions: ActionSheetAction[];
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
export function ActionSheet({
  open,
  title,
  message,
  actions,
  onClose,
  maskClosable = true,
  className,
  container,
}: ActionSheetProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const cancel = actions.find((a) => a.role === "cancel");
  const rows = actions.filter((a) => a !== cancel);

  const tap = (action: ActionSheetAction) => () => {
    action.onClick?.();
    onClose();
  };

  return createPortal(
    <div
      className="ad-actionsheet-scrim"
      onClick={maskClosable ? onClose : undefined}
    >
      <div
        className={`ad-actionsheet${className ? ` ${className}` : ""}`}
        role="dialog"
        aria-modal="true"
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
