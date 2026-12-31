import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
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
  const inputRef = useRef<HTMLInputElement>(null);
  const isChecked = checked ?? inner;
  // 备注: 同 name 非受控分组靠原生 input 互斥；兄弟被选中时
  // 原生只取消本项 DOM 勾选，不触发本项 change，故监听 document
  // change 同步内部状态（捕获阶段先于 React 根节点处理，避免
  // 重渲染把兄弟的原生勾选顶回去；同 form 才算同组，无 form 即整页同组，
  // 与原生分组口径一致）。挂载时若多个 defaultChecked，原生只
  // 保留最后一个，本项 DOM 已被取消则同步退选。
  useEffect(() => {
    if (checked !== undefined || !name) return;
    const own = inputRef.current;
    if (own && !own.checked) setInner(false);
    const onSiblingSelect = (event: Event) => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement)) return;
      if (target.type !== 'radio' || target.name !== name || target === own) return;
      if (target.form !== (own?.form ?? null)) return;
      if (target.checked) setInner(false);
    };
    // 备注: React 的 onChange 由 click 触发且会同步重渲染并按
    // 兄弟 checked 属性恢复原生勾选，故必须在 click 捕获阶段
    // 就退选；change 捕获兜底非点击触发的选中。
    document.addEventListener('click', onSiblingSelect, true);
    document.addEventListener('change', onSiblingSelect, true);
    return () => {
      document.removeEventListener('click', onSiblingSelect, true);
      document.removeEventListener('change', onSiblingSelect, true);
    };
  }, [checked, name]);
  const rootClass = ['ad-radio', isChecked ? 'is-checked' : '', disabled ? 'is-disabled' : '', className]
    .filter(Boolean)
    .join(' ');
  return (
    <label className={rootClass} style={style}>
      <input
        ref={inputRef}
        className="ad-radio__input"
        type="radio"
        name={name}
        value={value}
        checked={isChecked}
        disabled={disabled}
        onChange={() => { setInner(true); onChange?.(value); }}
      />
      <span className="ad-radio__circle" />
      {children ? <span className="ad-radio__label">{children}</span> : null}
    </label>
  );
}
