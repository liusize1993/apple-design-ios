/**
 * Searchbar — 照 Konsta UI（MIT）Searchbar 抄：44pt 玻璃胶囊，
 * 聚焦时右侧 44 圆形玻璃 X 取消钮 scale 弹入、胶囊同步缩窄，
 * 失焦为空时收起；点 X 清空、失焦、收起。
 */
import { useRef, useState } from "react";
import { t } from "../i18n";
import "./Searchbar.css";

/** Props for {@link Searchbar}. */
export interface SearchbarProps {
  /** Controlled value. Omit for uncontrolled use with `defaultValue`. */
  value?: string;
  /** Initial value when uncontrolled. */
  defaultValue?: string;
  /** Called with the new text on every change, including clear and cancel. */
  onChange?: (value: string) => void;
  /** Called with the current text when Enter / Search is pressed. */
  onSubmit?: (value: string) => void;
  /** Placeholder text. */
  placeholder?: string;
  /** Focuses the input on mount. */
  autoFocus?: boolean;
  /** 取消按钮组：show 显示、label 文案、onClick 点按回调（先清空并失焦）。不传不显示。 */
  cancel?: { show?: boolean; label?: string; onClick?: () => void };
  /** Grays the field out and blocks editing. */
  disabled?: boolean;
  /** Extra class name merged onto the root element. */
  className?: string;
}

/** An iOS search field, controlled or uncontrolled. */
export function Searchbar({
  value,
  defaultValue,
  onChange,
  onSubmit,
  placeholder,
  autoFocus = false,
  cancel,
  disabled = false,
  className,
}: SearchbarProps) {
  const [innerValue, setInnerValue] = useState(defaultValue ?? "");
  /* Konsta isEnabled：聚焦置 true；失焦且为空才收起取消钮。 */
  const [enabled, setEnabled] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  /* 键盘避让：visualViewport 缩小后把聚焦输入框滚入可见区（局部更新）。 */
  const keepAboveKeyboard = () => {
    const vv = window.visualViewport;
    if (!vv) return;
    vv.addEventListener(
      "resize",
      () => inputRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }),
      { once: true },
    );
  };
  const text = value ?? innerValue;

  const setText = (next: string) => {
    if (value === undefined) setInnerValue(next);
    onChange?.(next);
  };

  const classes = [
    "ad-searchbar",
    disabled ? "ad-searchbar--disabled" : null,
    enabled ? "ad-searchbar--enabled" : null,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <form
      className={classes}
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit?.(text);
      }}
    >
      <div className="ad-searchbar__capsule">
        <svg
          className="ad-searchbar__icon"
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
        >
          <circle cx="7" cy="7" r="5.2" stroke="currentColor" strokeWidth="1.7" />
          <path
            d="m11 11 3.4 3.4"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
        <input
          ref={inputRef}
          className="ad-searchbar__input"
          type="search"
          value={text}
          placeholder={placeholder ?? t("search")}
          disabled={disabled}
          autoFocus={autoFocus}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          enterKeyHint="search"
          onChange={(event) => setText(event.target.value)}
          onFocus={() => {
            setEnabled(true);
            keepAboveKeyboard();
          }}
          onBlur={() => {
            /* Konsta onGlobalBlur：为空才延一帧收起，有值保持。 */
            if (!text) setTimeout(() => setEnabled(false));
          }}
        />
        {text.length > 0 && !disabled && (
          <button
            type="button"
            className="ad-searchbar__clear"
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              setText("");
              inputRef.current?.focus();
            }}
          >
            <svg width="14" height="14" viewBox="0 0 20 20" fill="none">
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
      {cancel?.show && (
        <button
          type="button"
          className="ad-searchbar__cancel"
          disabled={disabled}
          onMouseDown={(event) => event.preventDefault()}
          tabIndex={enabled ? 0 : -1}
          onClick={() => {
            setText("");
            setEnabled(false);
            inputRef.current?.blur();
            cancel?.onClick?.();
          }}
        >
          {cancel?.label ?? (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="m4 4 8 8m0-8-8 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          )}
        </button>
      )}
    </form>
  );
}
