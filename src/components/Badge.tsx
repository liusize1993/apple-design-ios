import type { CSSProperties } from 'react';
// 备注: Badge 胶囊使用 --ad-red 底色与白色 13px 半粗文字，支持 count 与 dot 两种 variant
import './Badge.css';

export type BadgeVariant = 'count' | 'dot';

export interface BadgeProps {
  count?: number;
  variant?: BadgeVariant;
  max?: number;
  className?: string;
  style?: CSSProperties;
}

export function Badge({ count = 0, variant = 'count', max = 99, className, style }: BadgeProps) {
  const rootClass = ['ad-badge', `ad-badge--${variant}`, className].filter(Boolean).join(' ');
  if (variant === 'dot') {
    // 备注: 圆点形态不显示数字
    return <span className={rootClass} style={style} aria-hidden="true" />;
  }
  const text = count > max ? `${max}+` : String(count);
  return (
    <span className={rootClass} style={style}>
      {text}
    </span>
  );
}
