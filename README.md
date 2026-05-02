# Hexo Studio

A cross-platform desktop application for managing Hexo blogs, built with Electron and React.

## Features

- Post & page management (create, edit, publish, delete)
- Markdown editor with formula rendering (KaTeX)
- Image hosting (GitHub / S3 compatible)
- Theme management
- Friend links management
- One-click deploy
- Source repo backup (zip-based push/pull)
- Real-time task progress
- Auto-save drafts
- Dark / Light mode

## Tech Stack

- **Frontend**: React 18, MUI (Material Design 3), Zustand
- **Backend**: Electron, better-sqlite3, js-yaml
- **Build**: Vite, electron-builder

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## License

This project is licensed under the [GNU General Public License v3.0](LICENSE).

---

## Acknowledgments & License / 致谢与开源声明

### English

This project, **Hexo Studio**, is a derivative work based on the open-source project [Qexo](https://github.com/Qexo/Qexo) (Copyright (C) Qexo Contributors). The original Qexo project is licensed under the [GNU General Public License v3.0 (GPL-3.0)](https://www.gnu.org/licenses/gpl-3.0.html).

Hexo Studio has been developed by extracting core logic from Qexo's source code, refactoring it with Electron and React, and modifying or removing certain features to create a cross-platform desktop application. In accordance with the terms of the GPL-3.0 license, this derivative work is also distributed under the same GPL-3.0 license.

We gratefully acknowledge the original Qexo project and its contributors for their excellent work, which served as the foundation and inspiration for this project. All original copyright notices and license headers from the Qexo project have been preserved where applicable.

### 中文

本项目 **Hexo Studio** 是基于开源项目 [Qexo](https://github.com/Qexo/Qexo)（Copyright (C) Qexo Contributors）的源码进行二次开发的衍生作品。原 Qexo 项目采用 [GNU 通用公共许可证第三版 (GPL-3.0)](https://www.gnu.org/licenses/gpl-3.0.html) 开源。

Hexo Studio 在 Qexo 源码的基础上，使用 Electron 和 React 技术栈进行了重构，并对部分功能进行了删减和修改，以创建一个跨平台桌面应用。根据 GPL-3.0 协议的要求，本衍生作品同样在 GPL-3.0 协议下开源分发。

我们衷心感谢原 Qexo 项目及其贡献者的出色工作，他们的成果是本项目的基础和灵感来源。所有原 Qexo 项目的版权声明和许可证头部信息均已按要求保留。
