import { useState, type CSSProperties, type ReactNode } from 'react';
// 备注: 无 kit 源码；label 文字由 children 提供，整体为 iOS 圆形勾选样式
import './Checkbox.css';

export interface CheckboxProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export function Checkbox({ checked, defaultChecked = false, onChange, disabled = false, children, className, style }: CheckboxProps) {
  const [inner, setInner] = useState(defaultChecked);
  const isChecked = checked ?? inner;
  const rootClass = ['ad-checkbox', isChecked ? 'is-checked' : '', disabled ? 'is-disabled' : '', className]
    .filter(Boolean)
    .join(' ');
  return (
    <label className={rootClass} style={style}>
      <input
        className="ad-checkbox__input"
        type="checkbox"
        checked={isChecked}
        disabled={disabled}
        onChange={(event) => { setInner(event.target.checked); onChange?.(event.target.checked); }}
      />
      <span className="ad-checkbox__circle" aria-hidden="true">
        <svg className="ad-checkbox__mark" viewBox="0 0 24 24" focusable="false">
          <path
            d="M5.5 12.5l4 4 9-9"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {children ? <span className="ad-checkbox__label">{children}</span> : null}
    </label>
  );
}
