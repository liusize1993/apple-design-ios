#!/usr/bin/env node
// 备注: 从 design/kit-extraction/document-summary.json 生成 tokens.primitives.css / tokens.semantic.css / tokens.ts
// 备注: 无依赖；node scripts/generate-tokens.mjs [--check] [--diff <old.json>]

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const SUMMARY_PATH = resolve(ROOT, 'design/kit-extraction/document-summary.json');
const PRIMITIVES_OUT = resolve(ROOT, 'src/tokens.primitives.css');
const SEMANTIC_OUT = resolve(ROOT, 'src/tokens.semantic.css');
const TOKENS_TS_OUT = resolve(ROOT, 'src/tokens.ts');

// 备注: 语义映射表（现有手写 --ad-* 变量 -> swatch 名称，不含 Light/Dark 段）
// 备注: 名称按 normKey 模糊匹配（忽略大小写与分隔符），找不到时仅告警
const SEMANTIC_MAP = {
  '--ad-red': 'System Colors/1 Red',
  '--ad-orange': 'System Colors/2 Orange',
  '--ad-yellow': 'System Colors/3 Yellow',
  '--ad-green': 'System Colors/4 Green',
  '--ad-mint': 'System Colors/5 Mint',
  '--ad-teal': 'System Colors/6 Teal',
  '--ad-cyan': 'System Colors/7 Cyan',
  '--ad-blue': 'System Colors/8 Blue',
  '--ad-indigo': 'System Colors/9 Indigo',
  '--ad-purple': 'System Colors/10 Purple',
  '--ad-pink': 'System Colors/11 Pink',
  '--ad-brown': 'System Colors/12 Brown',
  '--ad-gray': 'Grays/Gray',
  '--ad-gray2': 'Grays/Gray 2',
  '--ad-gray3': 'Grays/Gray 3',
  '--ad-gray4': 'Grays/Gray 4',
  '--ad-gray5': 'Grays/Gray 5',
  '--ad-gray6': 'Grays/Gray 6',
  '--ad-label': 'Labels/1 Primary',
  '--ad-secondary-label': 'Labels/2 Secondary',
  '--ad-tertiary-label': 'Labels/3 Tertiary',
  '--ad-quaternary-label': 'Labels/4 Quaternary',
  '--ad-placeholder': 'Labels/3 Tertiary',
  '--ad-separator': 'Separators/Non-Opaque',
  '--ad-opaque-separator': 'Separators/Opaque',
  '--ad-fill': 'Fills/1 Primary',
  '--ad-secondary-fill': 'Fills/2 Secondary',
  '--ad-tertiary-fill': 'Fills/3 Tertiary',
  '--ad-quaternary-fill': 'Fills/4 Quaternary',
  '--ad-background': 'Backgrounds/Primary',
  '--ad-secondary-background': 'Backgrounds/Secondary',
  '--ad-tertiary-background': 'Backgrounds/Tertiary',
  '--ad-grouped-background': 'Backgrounds Grouped/Primary',
  '--ad-secondary-grouped-background': 'Backgrounds Grouped/Secondary',
  '--ad-tertiary-grouped-background': 'Backgrounds Grouped/Tertiary',
  // --ad-tint/--ad-on-tint 无对应 swatch，留在手写 tokens.css（引用 --ad-blue）
};

function slugifySegment(seg) {
  return seg.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
// 备注: 模式段形如 Light / Dark / Dark - Base / Dark - Elevated / Light - Vibrant。
// Base 是深色默认与 Light 配对同一 slug；Elevated/Vibrant 是独立模式，slug 带后缀分开。
function appearanceVariant(seg) {
  const m = /^(Light|Dark)(?:\s*-\s*(.+))?$/i.exec(seg.trim());
  if (!m) return null;
  const variant = (m[2] ?? '').trim().toLowerCase();
  return variant === 'base' ? '' : variant;
}
function isAppearance(seg) {
  return appearanceVariant(seg) !== null;
}
function stripAppearance(name) {
  return name.split('/').map((p) => p.trim()).filter((p) => p && !isAppearance(p)).join('/');
}
function toSlug(name) {
  const parts = name.split('/').map((p) => p.trim()).filter(Boolean);
  const variant = parts.map(appearanceVariant).find((v) => v) ?? '';
  const base = parts.filter((p) => !isAppearance(p)).map(slugifySegment).join('-');
  return variant ? `${base}-${slugifySegment(variant)}` : base;
}
function normKey(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '');
}
function isDarkName(name) {
  return /\/\s*Dark(\s*-|\/|$)/i.test(name);
}
function rgbToCss(rgba) {
  const [r, g, b, a] = rgba;
  const R = Math.round(r * 255);
  const G = Math.round(g * 255);
  const B = Math.round(b * 255);
  const A = Number.isFinite(a) ? Math.round(a * 1000) / 1000 : 1;
  return `rgb(${R} ${G} ${B} / ${A})`;
}
function swatchCommentLines(s) {
  const lines = [`/* ${s.id} ${s.name} */`];
  if (Array.isArray(s.rgba) && s.rgba[3] < 1) {
    const base = rgbToCss([s.rgba[0], s.rgba[1], s.rgba[2], 1]);
    const pct = Math.round(s.rgba[3] * 100);
    lines.push(`/* base ${base}; alt color-mix(in srgb, ${base} ${pct}%, transparent) */`);
  }
  return lines;
}

function main() {
  const args = process.argv.slice(2);
  const checkMode = args.includes('--check');
  const diffIdx = args.indexOf('--diff');
  const diffPath = diffIdx >= 0 ? args[diffIdx + 1] : null;

  if (!existsSync(SUMMARY_PATH)) {
    console.error(`✗ 找不到 ${SUMMARY_PATH}`);
    process.exit(1);
  }
  const summary = JSON.parse(readFileSync(SUMMARY_PATH, 'utf8'));
  const swatches = Array.isArray(summary.sharedSwatches) ? summary.sharedSwatches : [];
  if (swatches.length === 0) {
    console.error('✗ sharedSwatches 为空或缺失');
    process.exit(1);
  }

  // 备注: --diff 模式：与旧 summary 比对后退出
  if (diffPath) {
    const oldAbs = resolve(process.cwd(), diffPath);
    if (!existsSync(oldAbs)) {
      console.error(`✗ 找不到旧 summary: ${oldAbs}`);
      process.exit(1);
    }
    const oldSwatches = JSON.parse(readFileSync(oldAbs, 'utf8')).sharedSwatches ?? [];
    const oldById = new Map(oldSwatches.map((s) => [s.id, s]));
    const newById = new Map(swatches.map((s) => [s.id, s]));
    const added = swatches.filter((s) => !oldById.has(s.id));
    const removed = oldSwatches.filter((s) => !newById.has(s.id));
    const changed = [];
    for (const [id, ns] of newById) {
      const os = oldById.get(id);
      if (os && JSON.stringify(os.rgba) !== JSON.stringify(ns.rgba)) {
        changed.push({ id, name: ns.name, from: os.rgba, to: ns.rgba });
      }
    }
    console.log(`新增 ${added.length}:`);
    added.forEach((s) => console.log(`  + ${s.id} ${s.name}`));
    console.log(`删除 ${removed.length}:`);
    removed.forEach((s) => console.log(`  - ${s.id} ${s.name}`));
    console.log(`变更 ${changed.length}:`);
    changed.forEach((c) => console.log(`  ~ ${c.id} ${c.name}: ${JSON.stringify(c.from)} -> ${JSON.stringify(c.to)}`));
    process.exit(0);
  }

  // 备注: 按 slug 分组，Light/Dark 共用同一 slug 即配对
  const bySlug = new Map();
  for (const s of swatches) {
    const slug = toSlug(s.name);
    const bucket = bySlug.get(slug) ?? { light: [], dark: [] };
    (isDarkName(s.name) ? bucket.dark : bucket.light).push(s);
    bySlug.set(slug, bucket);
  }

  const fatal = [];
  const reports = [];
  for (const [slug, bucket] of bySlug) {
    if (bucket.light.length > 1) fatal.push(`重复 Light slug: ${slug} -> ${bucket.light.map((s) => s.id).join(', ')}`);
    if (bucket.dark.length > 1) fatal.push(`重复 Dark slug: ${slug} -> ${bucket.dark.map((s) => s.id).join(', ')}`);
    // 备注: 两类 kit 本就单外观，不算配对缺失：x. Kit 辅助色把 Light/Dark
    // 写在叶子名里（两边都在、slug 不同）且 Canvas Color 只有一份；
    // Elevated 背景是 iOS 深色独有层级，浅色没有对应 swatch。
    const singleMode = slug.startsWith('x-kit-') || slug.endsWith('-elevated');
    if (!singleMode && bucket.light.length === 0) reports.push(`孤立 Dark（无 Light 对应）: ${slug}`);
    if (!singleMode && bucket.light.length > 0 && bucket.dark.length === 0) reports.push(`Light 缺少 Dark 对应: ${slug}`);
  }
  if (fatal.length) {
    console.error('✗ 致命错误:');
    fatal.forEach((p) => console.error('  - ' + p));
    process.exit(1);
  }

  // 备注: 语义解析：normKey(去外观段名) -> 实际 slug
  const normMap = new Map();
  for (const [slug, bucket] of bySlug) {
    const src = bucket.light[0] ?? bucket.dark[0];
    if (src) normMap.set(normKey(stripAppearance(src.name)), slug);
  }
  function resolveSemanticSlug(baseName) {
    const slug = normMap.get(normKey(baseName));
    return slug ?? null;
  }

  // 备注: 生成 primitives.css
  const sortedSlugs = [...bySlug.keys()].sort((a, b) => a.localeCompare(b));
  const lightLines = [];
  const darkLines = [];
  for (const slug of sortedSlugs) {
    const bucket = bySlug.get(slug);
    if (bucket.light[0]) {
      swatchCommentLines(bucket.light[0]).forEach((l) => lightLines.push(`  ${l}`));
      lightLines.push(`  --ad-swatch-${slug}: ${rgbToCss(bucket.light[0].rgba)};`);
    } else if (slug.endsWith('-elevated')) {
      // 备注: Elevated 背景是 iOS 深色独有层级，kit 无浅色 swatch；
      // 浅色 elevated 与同名 base 同值，补齐定义，否则语义变量在浅色下悬空透明。
      const baseBucket = bySlug.get(slug.slice(0, -'-elevated'.length));
      if (baseBucket?.light[0]) {
        lightLines.push(`  /* 浅色 elevated = base（kit 无浅色 elevated swatch） */`);
        lightLines.push(`  --ad-swatch-${slug}: ${rgbToCss(baseBucket.light[0].rgba)};`);
      }
    }
    if (bucket.dark[0]) {
      swatchCommentLines(bucket.dark[0]).forEach((l) => darkLines.push(`  ${l}`));
      darkLines.push(`  --ad-swatch-${slug}: ${rgbToCss(bucket.dark[0].rgba)};`);
    }
  }
  const primitivesCss = [
    '/* 备注: 自动生成，勿手改 — scripts/generate-tokens.mjs */',
    '',
    ':root {',
    ...lightLines,
    '}',
    '',
    '[data-ad-appearance="dark"] {',
    ...darkLines,
    '}',
    '',
  ].join('\n');

  // 备注: 生成 tokens.semantic.css（语义变量仅引用 primitive）
  const semanticLines = [];
  const semanticResolved = [];
  for (const [semanticVar, baseName] of Object.entries(SEMANTIC_MAP)) {
    const slug = resolveSemanticSlug(baseName);
    if (!slug) {
      reports.push(`语义变量无法解析: ${semanticVar} -> ${baseName}`);
      continue;
    }
    semanticLines.push(`  ${semanticVar}: var(--ad-swatch-${slug});`);
    semanticResolved.push([semanticVar, slug]);
  }
  const semanticCss = [
    '/* 备注: 自动生成，勿手改 — scripts/generate-tokens.mjs */',
    '/* 备注: 语义变量仅引用 primitive，不复制色值 */',
    '',
    ':root {',
    ...semanticLines,
    '}',
    '',
  ].join('\n');

  // 备注: 生成 tokens.ts
  const primitiveTsLines = sortedSlugs.map((slug) => `  '${slug}': 'var(--ad-swatch-${slug})',`);
  const semanticTsLines = semanticResolved.map(([sv]) => `  '${sv.replace(/^--ad-/, '')}': 'var(${sv})',`);
  const tokensTs = [
    '// 备注: 自动生成，勿手改 — scripts/generate-tokens.mjs',
    '',
    '// 备注: primitive swatch 名称 -> CSS var() 引用',
    'export const tokens = {',
    ...primitiveTsLines,
    '} as const;',
    '',
    'export type TokenName = keyof typeof tokens;',
    '',
    '// 备注: 语义 token 名称 -> CSS var() 引用',
    'export const semanticTokens = {',
    ...semanticTsLines,
    '} as const;',
    '',
    'export type SemanticTokenName = keyof typeof semanticTokens;',
    '',
  ].join('\n');

  // 备注: --check 模式比对新旧；否则写盘
  const targets = [
    [PRIMITIVES_OUT, primitivesCss],
    [SEMANTIC_OUT, semanticCss],
    [TOKENS_TS_OUT, tokensTs],
  ];
  if (checkMode) {
    let stale = false;
    for (const [path, content] of targets) {
      const existing = existsSync(path) ? readFileSync(path, 'utf8') : '';
      if (existing !== content) {
        stale = true;
        console.error(`✗ 过期: ${path}`);
      }
    }
    reports.forEach((r) => console.warn('⚠ ' + r));
    if (stale) process.exit(1);
    console.log('✓ tokens 最新');
    process.exit(0);
  }

  for (const [path, content] of targets) writeFileSync(path, content, 'utf8');
  reports.forEach((r) => console.warn('⚠ ' + r));
  console.log(`✓ 已生成 ${bySlug.size} 个 primitive、${semanticResolved.length} 个语义变量`);
}

main();
