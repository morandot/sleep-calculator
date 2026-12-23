# 睡眠周期计算器

[English](./README.md) | 中文

基于科学的睡眠周期计算器，通过匹配约 90 分钟的自然睡眠周期，建议最佳的入睡和起床时间。采用温暖、无干扰的界面设计，适合夜间使用。

[![License: MIT](https://img.shields.io/badge/许可证-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Framework: Vite 8](https://img.shields.io/badge/Vite-8.x-646CFF?logo=vite)](https://vitejs.dev/)
[![Language: TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![PWA: Ready](https://img.shields.io/badge/PWA-就绪-0052FF?logo=progressive-web-apps)](https://web.dev/progressive-web-apps/)

**[在线预览](https://sleep.nopress.net)**

---

## 核心特性

- **科学算法**：基于约 90 分钟的睡眠周期推算，预留 15 分钟入睡时间。
- **跨午夜处理**：已过去的时间会淡化并标注，每条结果显示今天/明天，深夜使用也不会算错。
- **六种语言、独立 URL**：`/`（英文）、`/zh/`、`/zh-TW/`、`/ja/`、`/ko/`、`/es/` —
  每页均在构建时预渲染，拥有独立的标题、描述、Open Graph 标签与互指的 `hreflang` 链接。
- **暗色/亮色主题**：温暖色调设计系统，自动检测系统偏好，并采用 CSP 安全的同步引导脚本（无主题闪烁）。
- **响应式布局**：移动端优先，适配手机、平板和桌面端。
- **PWA**：可安装到手机或桌面，通过 Workbox 提供离线支持。
- **无障碍**：原生 `<input type="time">`、真实表单提交、`inert` 视图切换、`aria-live` 结果区、
  可用键盘操作的语言菜单、44px 触控目标、支持 reduced-motion。
- **零运行时依赖**：纯 TypeScript，无框架 — 快速且轻量。

## 技术栈

- **构建**：[Vite 8](https://vitejs.dev/)（MPA 构建）+ [TypeScript 5](https://www.typescriptlang.org/)
- **样式**：手写 CSS + CSS 自定义属性实现主题切换 — 不使用 CSS 框架
- **国际化**：由 `scripts/generate-pages.mjs` 读取 `src/translations.json` 静态预渲染
- **PWA**：通过 [`vite-plugin-pwa`](https://vite-pwa-org.netlify.app/) 接入 [Workbox](https://developer.chrome.com/docs/workbox/)
- **测试**：[Vitest 5](https://vitest.dev/) + [happy-dom](https://github.com/capricorn86/happy-dom)
- **字体**：Georgia（标题）、系统无衬线字体（正文）— 不加载网络字体

## 快速开始

### 环境要求

- Node.js 22.12 或更高版本
- npm（或兼容的包管理器）

### 命令

```bash
# 克隆
git clone https://github.com/your-username/sleep-calculator.git
cd sleep-calculator

# 安装依赖
npm install

# 开发（先生成各语言页面，再启动 Vite）
npm run dev

# 仅重新生成各语言 HTML 页面 + sitemap.xml
npm run pages

# 类型检查
npm run typecheck

# 运行测试
npm test

# 生产构建
npm run build

# 预览构建结果
npm run preview
```

## 项目结构

```text
sleep-calculator/
├── src/
│   ├── main.ts              # 入口：主题初始化、应用引导、SW 注册
│   ├── app.ts               # DOM 编排：事件绑定、渲染、视图切换
│   ├── results.ts           # 纯函数：构造结果列表
│   ├── sleep.ts             # 纯函数：睡眠周期计算（无 DOM、无副作用）
│   ├── i18n.ts              # 翻译查找与语言元数据
│   ├── state.ts             # 主题与时间格式状态（存储、系统偏好监听）
│   ├── types.ts             # 共享 TypeScript 类型
│   ├── translations.json    # 6 种语言的全部 UI 字符串 + 语言元数据
│   ├── page.template.html   # 带 {{token}} 占位符的 HTML 模板
│   ├── style.css            # 手写 CSS：设计 token、组件、动效
│   └── __tests__/           # Vitest 测试（sleep、results、i18n、state、app、pages）
├── public/
│   ├── icons/               # PWA 图标（any + maskable）
│   ├── og.png               # 1200x630 社交分享预览图
│   ├── theme-init.js        # 同步主题引导脚本（CSP 安全）
│   ├── favicon.svg
│   └── robots.txt
├── assets/                  # 生成位图资源所用的 SVG 源文件
├── scripts/
│   ├── generate-pages.mjs   # 渲染各语言 HTML + sitemap.xml
│   ├── indexnow.mjs         # IndexNow 提交
│   └── wait-deploy.mjs      # 等待生产部署生效
├── vercel.json              # 安全响应头（CSP）+ 缓存策略
└── vite.config.ts           # Vite MPA 构建 + PWA 配置
```

生成产物不入库：`index.html`、`zh/`、`zh-TW/`、`ja/`、`ko/`、`es/` 与
`public/sitemap.xml` 都由 `npm run pages` 生成（`npm run dev` / `npm run build` 会自动执行）。
请修改 `src/page.template.html`，而不是 `index.html`。

## 睡眠逻辑

每个睡眠周期约 **90 分钟**。应用建议在周期结束时醒来，额外预留约 **15 分钟**入睡时间。

- **6 个周期**：约 9 小时
- **5 个周期**：约 7.5 小时
- **4 个周期**：约 6 小时
- **3 个周期**：约 4.5 小时

四个选项始终全部展示：已经过去的时间会淡化并标注，推荐项是剩余选项中最长的那个
（优先 5 个周期以上）。

## 设计系统

界面遵循温暖、无干扰的设计理念：

- **暖调中性色** — 无冷蓝灰色
- **衬线标题**（Georgia），字重 500-600 — 正文使用系统无衬线字体
- **圆角 ≥ 6px** 用于所有交互元素
- **无渐变背景**，无纯黑/纯白，无装饰性动画
- **CSS 自定义属性** 实现无缝明暗主题切换

完整的设计 Token 参考请查看 `docs/geist-design.md`。

## 搜索引擎配置

`https://sleep.nopress.net` 已在 Bing Webmaster Tools 注册并完成验证，因此页面中没有
`msvalidate.01` 标签。若需要重新验证（例如换 Bing 账号），把 Bing 提供的标签加进
`src/page.template.html` 的 `<head>` 后重新构建。

| 文件                             | 作用                                                                   |
| -------------------------------- | ---------------------------------------------------------------------- |
| `public/robots.txt`              | 允许所有爬虫，并指向 sitemap                                           |
| `public/sitemap.xml`             | 随页面一起生成；每种语言一个 `<url>`，带互指 `hreflang` 与 `x-default` |
| `public/<key>.txt`               | IndexNow 密钥文件；文件本身就是凭据，必须留在站点根目录                |
| `.github/workflows/indexnow.yml` | 生产部署成功后自动向 IndexNow 提交 URL                                 |

```bash
npm run pages      # 重新生成各语言页面 + public/sitemap.xml
npm run indexnow   # 向 IndexNow 提交 URL（加 -- --dry-run 可预览）
```

`sitemap.xml` 与 `robots.txt` 只是发现信号，并不保证收录；实际收录情况请在
Bing Webmaster Tools 中确认。

## 许可证

[MIT 许可证](https://opensource.org/licenses/MIT)。
