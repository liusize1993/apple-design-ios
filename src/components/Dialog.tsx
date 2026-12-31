/** Dialog 警告弹窗：函数式 showDialog 优先，声明式保留；结果 {action, reason}。 */
/**
 * Dialog — iOS 27 dialog (UIAlertController .dialog), Liquid Glass regular.
 * Centered 300pt card, radius 34, left-aligned title/message, capsule
 * actions: two sit side by side (132x48, gap 8), others stack (gap 12).
 */
import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import "./Dialog.css";

/** Semantic role of an dialog action. */
export type DialogActionRole = "default" | "cancel" | "destructive";

/** One button in an {@link Dialog}. */
export interface DialogAction {
  /** Button title. */
  label: string;
  /** `destructive` renders red text on the gray capsule; `cancel` is a plain secondary action. Default `default`. */
  role?: DialogActionRole;
  /** Preferred action: semibold, like `preferredAction` in UIKit. */
  preferred?: boolean;
  /** Called on tap, before the dialog closes. */
  onClick?: () => void;
}

/** Dialog 内输入框（kit Input Field x 1 / x 2）。 */
export interface DialogInput {
  /** 占位文字。 */
  placeholder?: string;
  /** 受控值。 */
  value?: string;
  /** 非受控初始值。 */
  defaultValue?: string;
  /** 输入类型，如 text / password。 */
  type?: string;
  /** 值变化回调，参数为新文本。 */
  onChange?: (value: string) => void;
}

/** Props for {@link Dialog}. */
export interface DialogProps {
  /** Whether the dialog is presented. */
  open: boolean;
  /** Headline, 17 semibold, left-aligned. */
  title: ReactNode;
  /** Optional body text, 17 regular, #999999, left-aligned. */
  message?: ReactNode;
  /** Buttons. Exactly two render side by side; otherwise stacked. */
  actions: DialogAction[];
  /** 输入框数组（kit Input Field x 1 / x 2），渲染在文案与按钮之间。 */
  inputs?: DialogInput[];
  /** Called when the dialog should dismiss (action tap, Esc, scrim). */
  onClose: () => void;
  /**
   * Whether tapping the dimmed scrim dismisses. iOS dialogs do not, so the
   * default is `false`; Esc always dismisses.
   */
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

/** Modal dialog presented in a portal on `document.body`. */
export function Dialog({
  open,
  title,
  message,
  actions,
  inputs,
  onClose,
  maskClosable = false,
  className,
  container,
}: DialogProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const sideBySide = actions.length === 2;

  return createPortal(
    <div
      className="ad-dialog-scrim"
      onClick={maskClosable ? onClose : undefined}
    >
      <div
        className={`ad-dialog ad-glass${className ? ` ${className}` : ""}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="ad-dialog-text">
          <div className="ad-dialog-title">{title}</div>
          {message != null && <div className="ad-dialog-message">{message}</div>}
        </div>
        {inputs != null && inputs.length > 0 && (
          <div className="ad-dialog-inputs">
            {inputs.map((input, i) => (
              <AlertInputField key={i} input={input} />
            ))}
          </div>
        )}
        <div
          className={`ad-dialog-actions${sideBySide ? " ad-dialog-actions-row" : ""}`}
        >
          {actions.map((action, i) => (
            <button
              key={i}
              type="button"
              className={[
                "ad-dialog-button",
                action.role === "destructive" ? "ad-dialog-button-destructive" : "",
                // Kit: only the preferred action is Primary (tinted glass,
                // semibold); Cancel is Secondary like any default action.
                action.preferred && action.role !== "destructive"
                  ? "ad-dialog-button-emphasis"
                  : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onClick={() => {
                action.onClick?.();
                onClose();
              }}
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

/** 单个 Dialog 输入框，本地状态（局部更新）。 */
function AlertInputField({ input }: { input: DialogInput }) {
  const [inner, setInner] = useState(input.defaultValue ?? "");
  const text = input.value ?? inner;
  return (
    <input
      className="ad-dialog-input"
      type={input.type ?? "text"}
      value={text}
      placeholder={input.placeholder}
      onChange={(event) => {
        if (input.value === undefined) setInner(event.target.value);
        input.onChange?.(event.target.value);
      }}
    />
  );
}
