# ArborTab | 树签

轻量化标签页管理工具，有序、治愈的标签管理体验。

## 功能特性

- **侧边栏管理**：浏览器侧边栏实时展示当前标签，一键收起/恢复，支持搜索和导出
- **完整管理页面**：标签组的增删改查、拖拽排序、合并、去重、按名称/域名排序、锁定
- **自定义新标签页**：6 种可拖拽组件（时钟、搜索、快捷网站、待办、便签、天气），自由排版缩放
- **收藏功能**：收藏常用标签组，快速访问
- **主题个性化**：三套主题色、深色模式、自定义背景、透明度调节
- **数据导入导出**：支持 HTML 格式导出和数据导入

## 技术栈

- Vue 2.6 + Vue Router 3
- Element UI
- Manifest V3 (Service Worker)
- Edge Side Panel API

## 项目运行

### 环境要求

- Node.js >= 14
- npm >= 6

### 安装依赖

```bash
npm install
```

### 开发模式（监听文件变化自动构建）

```bash
npm run dev-ArborTab
```

### 生产构建

```bash
npm run build-arbortab
```

构建产物输出到 `dist/` 目录，可直接作为 Edge 扩展加载。

## 在 Edge 中加载

1. 执行 `npm run build-arbortab` 生成 `dist/` 目录
2. 打开 Edge，访问 `edge://extensions/`
3. 开启「开发者模式」
4. 点击「加载解压缩的扩展」
5. 选择 `dist/` 目录

## 发布到 Edge 应用商店

1. 执行生产构建：`npm run build-arbortab`
2. 将 `dist/` 目录打包为 ZIP 文件
3. 访问 [Edge 合作伙伴中心](https://partner.microsoft.com/dashboard/microsoftedge/overview)
4. 创建新扩展，上传 ZIP 包
5. 填写商店信息（描述、截图、隐私策略等）
6. 提交审核

## 权限说明

| 权限 | 用途 |
|------|------|
| `tabs` | 读取/创建/关闭浏览器标签页 |
| `sidePanel` | 提供侧边栏标签管理界面 |
| `storage` | 本地存储标签数据与用户设置 |

本扩展不收集任何用户数据，所有数据均存储在本地浏览器中。
