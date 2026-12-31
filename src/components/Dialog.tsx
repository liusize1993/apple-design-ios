/** Dialog 警告弹窗：函数式 showDialog 优先，声明式保留；结果 {action, reason}。 */
/**
 * Dialog — iOS 27 dialog (UIAlertController .dialog), Liquid Glass regular.
 * Centered 300pt card, radius 34, left-aligned title/message, capsule
 * actions: two sit side by side (132x48, gap 8), others stack (gap 12).
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import "./Dialog.css";

/** Dialog 进出动画时长（ms）：照 Konsta UI（MIT）Dialog 的 duration-400。 */
export const DIALOG_ANIMATION_MS = 400;

/** 是否要求减少动态效果（此时进出动画直接跳过）。 */
function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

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
  // 动画阶段：照 Konsta UI（MIT）Dialog——关闭态 scale(0.85)+opacity 0，
  // 遮罩 opacity 0，进出同为 400ms transition。rendered 控制挂载，
  // entered 控制关闭态 class；open 变 false 后先播退出再卸载。
  const [rendered, setRendered] = useState(open);
  const cardRef = useRef<HTMLDivElement>(null);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    if (open) {
      setRendered(true);
      // 先强制回流让关闭态样式真正生效，再 rAF 翻到打开态，
      // 否则翻转发生在首帧绘制前，transition 不会跑。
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
    }
    if (!rendered) return;
    setEntered(false);
    const timer = setTimeout(
      () => setRendered(false),
      prefersReducedMotion() ? 0 : DIALOG_ANIMATION_MS,
    );
    return () => clearTimeout(timer);
    // rendered 只作进入退出阶段的门闩，不参与依赖重跑。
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

  const sideBySide = actions.length === 2;

  return createPortal(
    <div
      className={`ad-dialog-scrim${entered ? "" : " ad-dialog-scrim-closed"}`}
      onClick={open && maskClosable ? onClose : undefined}
    >
      <div
        ref={cardRef}
        className={`ad-dialog ad-glass${entered ? "" : " ad-dialog-closed"}${className ? ` ${className}` : ""}`}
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
