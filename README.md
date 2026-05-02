# Hexo Studio

> **📌 本项目目前功能已完善，作者暂无时间继续扩展新功能（如 Hugo 等其他框架支持、更多部署方式等）。现有功能可正常使用，欢迎 Fork 后按需扩展开发。**
>
> **📌 This project is feature-complete for its current scope. The author has no time to extend it further (e.g., Hugo support, more deployment targets, etc.). Existing features work as-is. Forks are welcome to build upon it.**

---

跨平台 Hexo 博客管理桌面客户端，基于 Electron + React 构建。

A cross-platform desktop client for managing Hexo blogs, built with Electron and React.

<img width="2774" height="1730" alt="image" src="https://github.com/user-attachments/assets/3e7756ea-c1f8-4523-8e76-44a6622762cc" />


---

## 功能简介

- **文章管理** — 创建、编辑、发布、删除文章，支持 Markdown 编辑器
- **公式渲染** — 内置 KaTeX，自动渲染数学公式，无需额外配置
- **图床支持** — 支持 GitHub 仓库和 S3 兼容存储（AWS S3 / MinIO / Cloudflare R2）
- **主题管理** — 安装、切换、删除 Hexo 主题
- **友链管理** — 添加和管理友情链接
- **一键部署** — 支持 `hexo deploy` 一键部署
- **源码备份** — 基于 zip 压缩的源码仓库推送/拉取备份
- **自动保存** — 编辑文章时每 10 秒自动保存草稿，防止数据丢失
- **站点配置** — 在线编辑站点标题、副标题、备案号（ICP + 公安）、默认作者
- **深色/浅色模式** — 支持明暗主题切换
- **实时进度** — 构建、部署等任务实时显示进度和日志

## v1.0.0 版本说明

首个正式版本，包含以下核心功能：

| 功能 | 说明 |
|------|------|
| 文章/页面 CRUD | 支持标题、标签、分类、摘要、作者、封面图片 |
| 封面字段可配置 | 默认 `cover`，可自定义为 `cover_image` / `banner` / 等 |
| 站点配置 | 标题、副标题、默认作者、ICP 备案、公安备案 |
| 图床 | GitHub / S3 双模式，含链接预览 |
| 部署 | 支持 GitHub Pages 等 `hexo deploy` 目标 |
| 源码备份 | zip 压缩推送到 Git 仓库，支持拉取恢复 |
| 初始化向导 | 首次启动引导配置语言、管理员、博客路径 |

## 从源码打包

### 环境要求

- Node.js >= 18
- npm >= 9

### 步骤

```bash
# 1. 克隆仓库
git clone https://github.com/FengYuchen1314/Hexo-Studio.git
cd Hexo-Studio

# 2. 安装依赖
npm install

# 3. 开发模式运行
npm run dev

# 4. 打包生产版本
npm run build
```

打包产物位于 `release/` 目录：

- **Windows**: `Hexo Studio Setup x.x.x.exe`（NSIS 安装包，可选安装路径）
- **macOS**: 需在 macOS 上打包，生成 `.dmg`
- **Linux**: 需在 Linux 上打包，生成 `.AppImage` / `.deb` / `.rpm`

> 说明：跨平台打包需要在对应操作系统上执行，或使用 GitHub Actions / Docker 进行 CI 构建。

## 技术栈

| 层 | 技术 |
|----|------|
| 前端 | React 18, MUI (Material Design 3), Zustand |
| 桌面 | Electron 31 |
| 数据库 | better-sqlite3 (本地 SQLite) |
| 构建 | Vite, electron-builder |

## 许可证

本项目基于 [GNU General Public License v3.0](LICENSE) 开源。

---

## 致谢与开源声明 / Acknowledgments & License

本项目 **Hexo Studio** 是基于开源项目 [Qexo](https://github.com/Qexo/Qexo)（Copyright (C) Qexo Contributors）的源码进行二次开发的衍生作品。原 Qexo 项目采用 [GNU 通用公共许可证第三版 (GPL-3.0)](https://www.gnu.org/licenses/gpl-3.0.html) 开源。

Hexo Studio 在 Qexo 源码的基础上，使用 Electron 和 React 技术栈进行了重构，并对部分功能进行了删减和修改，以创建一个跨平台桌面应用。根据 GPL-3.0 协议的要求，本衍生作品同样在 GPL-3.0 协议下开源分发。

我们衷心感谢原 Qexo 项目及其贡献者的出色工作，他们的成果是本项目的基础和灵感来源。所有原 Qexo 项目的版权声明和许可证头部信息均已按要求保留。

---

**Hexo Studio** is a derivative work based on the open-source project [Qexo](https://github.com/Qexo/Qexo) (Copyright (C) Qexo Contributors), licensed under the [GNU General Public License v3.0 (GPL-3.0)](https://www.gnu.org/licenses/gpl-3.0.html).

This project was developed by extracting core logic from Qexo, refactoring it with Electron and React, and modifying or removing certain features to create a cross-platform desktop application. In accordance with the GPL-3.0 license, this derivative work is distributed under the same license.

We gratefully acknowledge the original Qexo project and its contributors. All original copyright notices and license headers have been preserved where applicable.
