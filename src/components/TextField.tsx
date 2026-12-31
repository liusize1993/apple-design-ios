/**
 * TextField — iOS 26 single-line text input.
 * 52pt tall, 12pt radius, 17pt text, tint caret, no focus ring (as on iOS).
 */
import { useRef, useState } from "react";
import type { ReactNode } from "react";
import "./TextField.css";

/** Background style of a {@link TextField}. */
export type TextFieldStyle = "filled" | "plain";

/** 原生 input 属性组（合并为一个对象 prop，守 12 prop 上限）。 */
export interface TextFieldInput {
  /** Input type, e.g. `"text"`, `"password"`, `"email"`, `"tel"`, `"number"`. */
  type?: string;
  /** Form field name. */
  name?: string;
  /** Autocomplete hint passed to the input. */
  autoComplete?: string;
  /** Virtual keyboard hint passed to the input. */
  inputMode?: "none" | "text" | "decimal" | "numeric" | "tel" | "search" | "email" | "url";
  /** Maximum character count. */
  maxLength?: number;
  /** Focuses the input on mount. */
  autoFocus?: boolean;
}

/** Props for {@link TextField}. */
export interface TextFieldProps {
  /** `"filled"` sits on a tertiary-fill background; `"plain"` (default) has no background. */
  variant?: TextFieldStyle;
  /** Leading label inside the field. */
  label?: ReactNode;
  /** Placeholder shown while empty. */
  placeholder?: string;
  /** Controlled value. Omit for uncontrolled use with `defaultValue`. */
  value?: string;
  /** Initial value when uncontrolled. */
  defaultValue?: string;
  /** Called with the new text on every change, including clear. */
  onChange?: (value: string) => void;
  /** Grays the field out and blocks editing. */
  disabled?: boolean;
  /** Shows a gray clear button while the field has text. */
  clearButton?: boolean;
  /** Icon node rendered before the input. */
  leadingIcon?: ReactNode;
  /** 原生 input 属性组：type/name/autoComplete/inputMode/maxLength/autoFocus。 */
  input?: TextFieldInput;
  /** Called when Enter is pressed. */
  onSubmit?: (value: string) => void;
  /** Extra class name merged onto the root element. */
  className?: string;
}

/** An iOS text field, controlled or uncontrolled. */
export function TextField({
  variant = "plain",
  label,
  placeholder,
  value,
  defaultValue,
  onChange,
  disabled = false,
  clearButton = false,
  leadingIcon,
  input,
  onSubmit,
  className,
}: TextFieldProps) {
  const [innerValue, setInnerValue] = useState(defaultValue ?? "");
  const inputRef = useRef<HTMLInputElement>(null);
  /* 键盘避让：visualViewport 缩小后把聚焦输入框滚入可见区（局部更新，不触发整页重渲染）。 */
  const keepAboveKeyboard = () => {
    const vv = window.visualViewport;
    if (!vv) return;
    const onResize = () => {
      inputRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    };
    vv.addEventListener("resize", onResize, { once: true });
  };
  const text = value ?? innerValue;

  const setText = (next: string) => {
    if (value === undefined) setInnerValue(next);
    onChange?.(next);
  };

  const classes = [
    "ad-text-field",
    `ad-text-field--${variant}`,
    disabled ? "ad-text-field--disabled" : null,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classes}>
      {label != null && <span className="ad-text-field__label">{label}</span>}
      {leadingIcon != null && (
        <span className="ad-text-field__leading-icon">
          {leadingIcon}
        </span>
      )}
      <input
        ref={inputRef}
        className="ad-text-field__input"
        type={input?.type ?? "text"}
        value={text}
        placeholder={placeholder}
        disabled={disabled}
        autoFocus={input?.autoFocus}
        name={input?.name}
        autoComplete={input?.autoComplete}
        inputMode={input?.inputMode}
        maxLength={input?.maxLength}
        onChange={(event) => setText(event.target.value)}
        onFocus={keepAboveKeyboard}
        onKeyDown={(event) => {
          if (event.key === "Enter") onSubmit?.(text);
        }}
      />
      {clearButton && text.length > 0 && !disabled && (
        <button
          type="button"
          className="ad-text-field__clear"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            setText("");
            inputRef.current?.focus();
          }}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <circle cx="10" cy="10" r="10" fill="currentColor" />
            <path
              d="M7 7l6 6m0-6l-6 6"
              stroke="var(--ad-background)"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </button>
      )}
    </div>
  );
}
