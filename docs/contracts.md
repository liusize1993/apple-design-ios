---
title: 组件契约表
group:
  title: 通用
  order: 1
---

# 组件契约表

每组件契约：ref 目标 / children 类型 / 透传白名单 / 默认值 / 表单语义。
通则：className/style 只落根元素；不裸透传 ...rest（白名单外属性不进 DOM）；
受控/非受控成对（value+onChange(value) / defaultValue）；布尔只表独立状态，
互斥模式用枚举（variant）；异步动作防重复提交（pending 期间禁用并恢复）；
输入字号 ≥16 防 iOS 自动放大；文案不硬编码英文默认值（kit 示例文字除外）。

| 组件 | ref | children | 透传白名单 | 表单语义 |
|---|---|---|---|---|
| Button | button 元素 | 文字/图标 | aria-label, type（原生） | type=submit 可提交 |
| Toggle | button | 无 | aria-label | checked/onChange(boolean) |
| Checkbox | label>input | 标签文字 | name | 原生 checkbox |
| Radio | label>input | 标签文字 | name | 原生 radio 组 |
| TextField | input | 无 | name, type（原生） | 原生 input |
| SearchField | input | 无 | 无 | type=search，清除保焦点、取消失焦 |
| Slider/Stepper | 容器 | 无 | aria-label | value/onChange(number) |
| SegmentedControl | 容器 | 无（options 数组） | 无 | value=下标 |
| List/ListRow | div | 组合子件 | 无 | 行 onClick；左滑操作数组 |
| 浮层（Alert 等） | 无（函数式） | 内容节点 | 无 | 结果 {action, reason}，canDismiss 守卫 |
| Toast | 无（函数式 toast） | 提示内容 | 无 | 队列单显，自动消失 |
| Sidebar | nav | 组合子件 | 无 | selected 由调用方控制 |

视觉变量来源：颜色只准引语义层 --ad-*（生成自套件 swatch 引用）；
玻璃/材质/字阶在 tokens.css 逐项标注来源；非 kit 量值在组件注释标明。
