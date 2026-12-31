# Apple iOS 27 UI Kit 全量抽取数据集

来源：`Apple_iOS_27_UI_Kit.sketch`（207,834,444 字节，sha256
`839ecf260025264db9000a4ce23ef2804c33c8d62642a6373ed310858ca64171`），36 页。
抽取日期：2026-12-31。只含数值/文字数据，不含 .sketch 原文件与苹果图片素材。

## 溯源与验证

- 豆包（工作模式沙箱）独立抽取全部 36 页并回报逐页计数；本地 Python
  解析同一文件逐页对账：36/36 页 symbolMaster 数、文字层数、唯一文字数
  全部一致（合计 1919 / 2370 / 460），文档级 sharedSwatches 107、
  layerStyles 42、layerTextStyles 105 一致。
- 本目录 JSON 为本地解析产物（与豆包计数对账通过）；豆包的 zip 附件
  无法经派活台取回，其逐页计数与回执存于派活记录。

## 文件

- `NN-<page>.json`：每页一份。字段：`page`、`layerCountsByClass`、
  `symbolMasters`（全名路径 + frame 宽高）、`variantMatrixByPosition`
  （按名称 `/` 分段的位置维度计数）、`uniqueTexts`（文字 + 字体名/字号 +
  次数）、`fills`（RGBA + `swatchID`/`swatchName`/`swatchRGBA` 引用，
  引用不拍扁）、`cornerRadii`（`style.corners.radii`，`FLT_MAX` 为胶囊
  哨兵）、`shadowBlurRadii`、`blurs`。
- `document-summary.json`：36 页汇总 + 107 sharedSwatches（名 + RGBA，
  含 Light/Dark/Vibrant/Elevated 模式）+ 42 layerStyles + 105
  layerTextStyles（字体/字号/行高）。

## 已知限制

- symbolInstance 的 override（实例级文字/颜色覆盖）未解析。
- SF Symbols 私用区字形保留原始码点，未解码为符号名。
- 变体维度由 symbolMaster 名称路径推断（套件 `variantProperties` 为空）。
- 渲染像素/毛玻璃实际外观不在数据内，只有参数。
