# Beijing Subway 3D · 北京地铁 3D 建模

[![Three.js](https://img.shields.io/badge/Three.js-0.174-black?logo=threedotjs)](https://threejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.2-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

基于 **Three.js + TypeScript + Vite** 构建的北京地铁昌平线车站 3D 可视化与交互漫游项目，包含**南邵站 3D 实景漫游 Web 应用**、**北邵洼站 C 口独立 3D 模型资产**，以及基于公开网络整理的结构化**建模参考资料库**。

> [!NOTE]
> **资料来源声明**：本仓库收录的所有参考照片、车站信息、工程文献、视频索引与规范文件**全部来源于公开网络**（包括 Wikimedia Commons、北京地铁官网、北京市政府及交通运输部信息公开平台等），不包含任何涉密、内部或非公开竣工图纸。模型中的尺寸与标高均为基于公开资料估算的参数化数值，仅用于 3D 可视化展示与技术交流。

---

## 核心内容

### 1. 南邵站 3D 实景漫游（`nanshao-walkthrough/`）

- **空间结构**：覆盖地面出入口环境、B1 站厅层（闸机、安检、售票区、付费区）与 B2 岛式站台层（楼扶梯、屏蔽门、候车区、轨道与列车）。
- **多模式交互**：
  - **第一人称漫游**：桌面端支持 `WASD` / 方向键移动、鼠标拖拽转向、`Shift` 加速；移动端支持虚拟摇杆与触控转向（含微信内横屏适配）。
  - **8 处预设视点**：南厅闸机、站厅付费区、站厅楼梯口、北厅售票区、站台楼扶梯、站台屏蔽门、站台候车区、站台中部。
  - **轨道视角与楼层剖切**：支持自由缩放旋转与按楼层切换观察。
- **单文件离线分发**：通过 `vite-plugin-singlefile` 构建为独立 HTML 文件，无需启动服务端即可在本地浏览器直接打开。

### 2. 北邵洼站 C 口 3D 模型（`models/beishaowa-exit-c/`）

提供标准 3D 模型与多视角渲染预览：

- 3D 资产：`beishaowa_exit_c.glb`、`beishaowa_exit_c.sculta`、`beishaowa_exit_c.svg`
- 预览图：`preview_quad.png`、`preview_iso.png`、`preview_front.png`、`preview_right.png`

<p align="center">
  <img src="models/beishaowa-exit-c/preview_quad.png" alt="北邵洼站 C 口四视图预览" width="760" />
</p>

### 3. 公开参考资料库（`references/nanshao-station/`）

- [南邵站资料索引（HTML）](references/nanshao-station/index.html)：按站内、出入口、列车外观、列车内部、公开文件分类索引，每张图片均标注原作者、拍摄年份、原始 Wikimedia Commons 链接及 CC 授权协议。
- [实景建模核对表（Markdown）](references/nanshao-station/checklist.md)：对照公开证据与代码几何参数的建模核对记录。

---

## 目录结构

```text
beijing-subway-3d/
├── nanshao-walkthrough/            # 南邵站 3D 实景漫游（Three.js + Vite + TypeScript）
│   ├── src/
│   │   ├── data/nanshaoConfig.ts   # 车站几何尺寸与标高参数
│   │   └── real/                   # 场景构建、材质、地面环境与交互控制
│   ├── dist-real/                  # 构建生成的单文件离线 HTML
│   ├── 启动南邵站漫游.command         # macOS 一键打开离线版脚本
│   ├── package.json
│   └── vite.config.ts
├── models/
│   └── beishaowa-exit-c/           # 北邵洼站 C 口 3D 模型（GLB / Sculta / SVG / 预览图）
├── references/
│   └── nanshao-station/            # 南邵站公开网络参考资料库
│       ├── index.html              # 可视化资料索引页（含来源与授权链接）
│       ├── checklist.md            # 实景建模核对表
│       ├── 01-interior/            # 站内公开照片（Wikimedia Commons）
│       ├── 02-exits/               # 出入口公开照片（Wikimedia Commons）
│       ├── 03-train-exterior/      # 列车外观公开照片（Wikimedia Commons）
│       ├── 04-train-interior/      # 列车内部公开照片（Wikimedia Commons）
│       └── 05-public-docs/         # 公开规范文件离线副本
├── LICENSE
└── README.md
```

---

## 快速开始

### 方式一：直接体验离线版（无需安装依赖）

- **macOS**：双击 `nanshao-walkthrough/启动南邵站漫游.command`
- **通用方式**：直接用现代浏览器打开 `nanshao-walkthrough/dist-real/南邵站实景漫游.html`

### 方式二：本地开发与重新构建

需要 Node.js 18+：

```bash
cd nanshao-walkthrough
npm install

# 启动本地开发服务器（默认端口 5174）
npm run dev

# 类型检查并重新构建单文件离线版到 dist-real/
npm run build
```

---

## 资料来源与免责声明

1. **全部来源于公开网络**：本项目中使用的所有参考照片、文字资料、视频链接及政策文件均采集自公开互联网渠道，未涉及任何非公开测绘数据、内部设计图纸或涉密信息：
   - **参考照片**：均来自 [Wikimedia Commons](https://commons.wikimedia.org/)，采用 CC BY-SA 3.0 / CC BY-SA 4.0 协议，具体作者与来源链接详见 [references/nanshao-station/index.html](references/nanshao-station/index.html)。
   - **站点与工程公开信息**：来自北京地铁官方网站、北京市发改委与公共资源交易平台公开信息、公开学术文献及公开视频平台。
   - **规范与预案文件**：来自交通运输部及北京市应急管理局公开发布的规范性文件。
2. **非工程测量依据**：代码中的建筑尺寸、柱距、标高及设施数量均为结合公开影像推算的参数化建模值，**不可作为工程测绘、施工或应急考核依据**。
3. **版权说明**：如对本仓库收录的任何公开参考素材存在版权疑问，请提交 Issue 联系，我们将第一时间核实并处理。

---

## 开源协议

- 本项目原创源代码采用 [MIT License](LICENSE) 开源。
- `references/` 目录下的第三方公开图片及政府公开文件沿用其原始授权协议（如 CC BY-SA 3.0 / CC BY-SA 4.0 及相关公开文件规定）。
