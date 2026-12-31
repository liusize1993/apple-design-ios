// 备注: 生成 Dumi 组件页的 API 表（从 Props 接口解析），并为缺页组件建页。
// 用法: node scripts/generate-docs.mjs
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// 备注: 每组件最小演示（文字照套件示例：Play/Label/Title 等）
const DEMOS = {
  Slider: `<Slider defaultValue={0.5} />`,
  Stepper: `<Stepper defaultValue={1} />`,
  PageControl: `<PageControl count={5} value={0} background />`,
  SearchField: `<SearchField placeholder="Search" />`,
  TextField: `<TextField placeholder="Label" />`,
  NavigationBar: `<NavigationBar title="Title" size="large" />`,
  Toolbar: `<Toolbar items={[{ label: "Label" }, { label: "Label" }]} />`,
  TabBar: `<TabBar value={0} onChange={() => {}} tabs={[{ label: "Label" }, { label: "Label" }]} />`,
  EmptyState: `<EmptyState title="Title" message="Message" />`,
  ProgressIndicator: `<div style={{ display: "grid", gap: 16 }}><ProgressIndicator variant="linear" value={0.5} /><ProgressIndicator variant="circular" /></div>`,
  Badge: `<div style={{ display: "flex", gap: 12 }}><Badge count={3} /><Badge count={128} /><Badge variant="dot" /></div>`,
  Checkbox: `<Checkbox defaultChecked>Label</Checkbox>`,
  Radio: `<Radio defaultChecked>Label</Radio>`,
  Toast: `<button onClick={() => toast("Label")}>Play</button>`,
  Sidebar: `<Sidebar><SidebarSection title="Header"><SidebarItem title="Title" selected /><SidebarItem title="Title" /></SidebarSection></Sidebar>`,
  Picker: `<Picker options={[{ value: "a", label: "Label" }, { value: "b", label: "Label" }]} />`,
  DateTimePicker: `<DateTimePicker />`,
  ColorPicker: `<ColorPicker />`,
  Alert: `<button onClick={() => showAlert({ title: "Title", message: "Message", actions: [{ label: "Label" }] })}>Play</button>`,
  ActionSheet: `<button onClick={() => showActionSheet({ actions: [{ label: "Label" }, { label: "Label", destructive: true }] })}>Play</button>`,
  Sheet: `<button onClick={() => showSheet({ title: "Title", children: <p>Label</p> })}>Play</button>`,
  Menu: `<button onClick={(e) => showMenu({ anchor: e.currentTarget, items: [{ label: "Label" }, { label: "Label" }] })}>Play</button>`,
  Popover: `<button onClick={(e) => showPopover({ anchor: e.currentTarget, content: <p>Label</p> })}>Play</button>`,
  Notification: `<button onClick={() => notify({ title: "Title", message: "Message" })}>Play</button>`,
  ActivityView: `<button onClick={() => showActivityView({})}>Play</button>`,
  Layout: `<Layout><p>Label</p></Layout>`,
  FaceID: `<FaceID />`,
  Keyboard: `<Keyboard />`,
  ProductBezel: `<ProductBezel />`,
};
const EXTRA_IMPORTS = {
  Toast: ", toast", Alert: ", showAlert", ActionSheet: ", showActionSheet",
  Sheet: ", showSheet", Menu: ", showMenu", Popover: ", showPopover",
  Notification: ", notify", ActivityView: ", showActivityView",
  Sidebar: ", SidebarSection, SidebarItem",
};

function apiTable(src, comp) {
  const m = new RegExp(`export interface ${comp}Props[^{]*\\{([\\s\\S]*?)\\n\\}`).exec(src);
  if (!m) return "";
  const rows = [];
  for (const line of m[1].split("\n")) {
    const pm = /^\s{2}("?[a-zA-Z-]+")?(\?)?:\s*(.+);$/.exec(line);
    if (pm) rows.push(`| ${pm[1]} | ${pm[2] ? "否" : "是"} | \`${pm[3].replace(/\|/g, "\\|")}\` |`);
  }
  if (!rows.length) return "";
  return `\n## API\n\n| 属性 | 必填 | 类型 |\n|---|---|---|\n${rows.join("\n")}\n`;
}

const files = readdirSync(resolve(ROOT, "src/components")).filter((f) => f.endsWith(".tsx"));
let created = 0, updated = 0;
for (const file of files) {
  const comp = file.replace(".tsx", "");
  const slug = comp.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
  const pagePath = resolve(ROOT, `docs/components/${slug}.md`);
  const src = readFileSync(resolve(ROOT, `src/components/${file}`), "utf8");
  const table = apiTable(src, comp);
  if (existsSync(pagePath)) {
    let page = readFileSync(pagePath, "utf8");
    page = page.replace(/\n## API[\s\S]*$/, "\n");
    writeFileSync(pagePath, page.trimEnd() + "\n" + table);
    updated++;
  } else if (DEMOS[comp]) {
    const page = `# ${comp}\n\n\`\`\`tsx\nimport { ${comp}${EXTRA_IMPORTS[comp] ?? ""} } from "@liusize1993/apple-design-ios";\nexport default () => (\n  ${DEMOS[comp]}\n);\n\`\`\`\n${table}`;
    writeFileSync(pagePath, page);
    created++;
  } else {
    console.warn(`无演示模板，跳过 ${comp}`);
  }
}
console.log(`新建 ${created} 页，更新 API 表 ${updated} 页`);
