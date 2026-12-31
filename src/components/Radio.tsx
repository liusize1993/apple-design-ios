import { useState, type CSSProperties, type ReactNode } from 'react';
// 备注: 无 kit 源码；与 Checkbox 同款圆形，选中时中心填充圆点，name 可选用于分组
import './Radio.css';

export interface RadioProps {
  value?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (value: string) => void;
  name?: string;
  disabled?: boolean;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export function Radio({ value = '', checked, defaultChecked = false, onChange, name, disabled = false, children, className, style }: RadioProps) {
  const [inner, setInner] = useState(defaultChecked);
  const isChecked = checked ?? inner;
  const rootClass = ['ad-radio', isChecked ? 'is-checked' : '', disabled ? 'is-disabled' : '', className]
    .filter(Boolean)
    .join(' ');
  return (
    <label className={rootClass} style={style}>
      <input
        className="ad-radio__input"
        type="radio"
        name={name}
        value={value}
        checked={isChecked}
        disabled={disabled}
        onChange={() => { setInner(true); onChange?.(value); }}
      />
      <span className="ad-radio__circle" aria-hidden="true" />
      {children ? <span className="ad-radio__label">{children}</span> : null}
    </label>
  );
}
