# Antigravity 2.0 汉化包（反重力中文）｜Windows / Mac 简体中文语言包

[![最新版本](https://img.shields.io/github/v/release/Ace2025001/antigravity-desktop-zhcn?label=%E6%9C%80%E6%96%B0%E7%89%88%E6%9C%AC)](https://github.com/Ace2025001/antigravity-desktop-zhcn/releases/latest)
[![Stars](https://img.shields.io/github/stars/Ace2025001/antigravity-desktop-zhcn?style=flat&color=gold&label=Stars)](https://github.com/Ace2025001/antigravity-desktop-zhcn/stargazers)
[![下载量](https://img.shields.io/github/downloads/Ace2025001/antigravity-desktop-zhcn/total?label=%E4%B8%8B%E8%BD%BD%E9%87%8F)](https://github.com/Ace2025001/antigravity-desktop-zhcn/releases)
[![平台](https://img.shields.io/badge/%E5%B9%B3%E5%8F%B0-Windows%20x64%20%7C%20macOS%20Apple%20%E8%8A%AF%E7%89%87-blue)](#支持范围)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![已适配客户端](https://img.shields.io/badge/%E5%B7%B2%E9%80%82%E9%85%8D%E5%AE%A2%E6%88%B7%E7%AB%AF-2.43.0-brightgreen)](#支持范围)

**现已完整适配 Google Antigravity v2.43.0（反重力桌面版）**：内置 **`18,500+` 条精确词条 + `4,800+` 条动态规则**（覆盖菜单、设置、工作流、智能体与 127 个官方与合作方插件市场），**解压自带运行环境（无需安装 Node.js）**。仅做轻量拦截注入、不替换官方核心 `app.asar`，在客户端内直接集成 **「汉化中心」**，支持**不卸载 1 秒切换中英文**、**设置页中文关键词搜索**、**更新后自动重汉化**以及**一键完全还原官方原版**。

[安装教程](https://ace2025001.github.io/antigravity-desktop-zhcn/) · [常见问题](https://ace2025001.github.io/antigravity-desktop-zhcn/faq/) · [更新日志](https://ace2025001.github.io/antigravity-desktop-zhcn/changelog/) · [AI 助手安装指南](docs/ai-install.md) · [English](README.en.md)

### [⬇ 下载完整汉化包（Windows + Mac）](https://github.com/Ace2025001/antigravity-desktop-zhcn/releases/latest/download/Antigravity-Windows%2BMac.zip)

> 右键“全部解压缩”，进入 `win启动` 或 `mac启动`，双击 **启动中文** 就行（详见[使用步骤](#使用步骤)）。觉得好用，欢迎点右上角 ⭐ **Star** 支持！
>
> 想让 AI 助手代劳：把这句话发给豆包、DeepSeek、Claude Code、Codex 等 AI 助手——“帮我把 https://github.com/Ace2025001/antigravity-desktop-zhcn 安装到电脑上，按仓库里的 docs/ai-install.md 操作”

> 💬 **欢迎加入 [Antigravity & AI 交流群](https://github.com/Ace2025001)**

## 主要特点

- **解压即用**：内置运行环境，无需安装 Node.js等其他工具；自动找到客户端，找不到时弹窗选择。
- **客户端更新后自动汉化**：在客户端里点“重启以更新”后，自动跟着重新汉化；也可以设为询问。
- **汉化中心**：客户端左上角 `Antigravity` 菜单（Mac 在系统顶部菜单栏）打开，查看版本、检查更新、调整全部设置，也能不卸载直接秒切“中文汉化 / 英文原版”；悬停有说明，点一下就保存。[点击查看视频演示](https://ace2025001.github.io/antigravity-desktop-zhcn/video/antigravity-zhcn-demo-v4.mp4)。
- **汉化包自动更新最新词库**：打开或退出客户端时按设置检查新版本并校验 SHA-256，可自动升级或弹窗提醒。
- **翻译全面**：2 万多条人工整理的译文，用语统一，告别中英混杂；支持纯英文对话标题自动翻译。
- **联网翻译**：Antigravity 更新出了汉化包还没收录的新文字时，可以先用联网补充翻译临时显示中文，等收录了人工译文自动替换。
- **安全可恢复**：对话记录原样保留，一键卸载汉化；Mac 保留官方原版，另建中文副本。
- **官方中文版提醒**：官方中文即将推出时，客户端右下角提示一次；检测到官方中文已开启时再提示一次，可一键切换到官方中文（同时停止自动重新汉化）或打开卸载程序。提示不联网，每种只出现一次。

## 汉化效果与覆盖范围

| 登录页 | 插件市场 |
|---|---|
| ![Antigravity 汉化后的登录页：欢迎使用 Antigravity、通过 Google 继续](docs/images/zhcn-login.jpg) | ![Antigravity 汉化后的插件市场：分类、搜索与官方插件说明](docs/images/zhcn-marketplace.webp) |

**智能体执行过程**

![Antigravity 汉化后的智能体执行过程：任务进度 6/6 步骤、文件编辑与模型操作](docs/images/zhcn-agent-run.jpg)

**设置页面**

![Antigravity 汉化后的通用设置：界面布局、全局权限与输入框设置](docs/images/zhcn-settings-general.jpg)

- **基础界面**：主菜单、系统托盘、全局设置、独立对话面板、权限确认弹窗。
- **智能体（Agent）执行过程**：文件创建 / 编辑 / 删除、运行命令与退出代码、MCP 工具调用、图片生成、网页读取、思考中 / 工作中 / 探索中等状态，命令和路径原样保留。
- **插件市场**：官方与合作伙伴的 100+ 插件、子选项、推荐提示词和授权说明。
- **其他细节**：首页问候语、模型用量与配额说明、对话时间线卡片、输入框快捷键提示。
- **保留专有名词**：`agy` CLI、Catppuccin、Dracula、One Dark Pro、Tokyo Night 等不翻译。
- **保持原样**：你输入的内容、对话内容、代码、路径、命令和终端输出。

## 使用步骤

1. 下载后右键“全部解压缩”，在解压出来的文件夹里运行。
2. Windows 打开 `win启动`，Mac 打开 `mac启动`。
3. 双击 **启动中文**，按提示完成。第一次运行会问设置，直接回车用推荐值即可。

想改设置、查看版本、检查更新，或临时对照官方英文原版，在客户端左上角 `Antigravity` 菜单（Mac 在系统顶部菜单栏）打开 **汉化中心**（可在“界面语言”里不卸载秒切 **英文原版 / 中文汉化**，原版状态下仍保留“汉化中心”入口方便切回）；需要**完全卸载汉化**并还原客户端文件时，再双击 **卸载汉化**：

![Antigravity 客户端内汉化中心：从左上角 Antigravity 菜单打开，支持查看版本、检查更新与调整设置](docs/images/zhcn-pack-center.png)

解压后的目录如下，你只需要用到各自系统文件夹里的两个入口：

```text
antigravity汉化包/
├─ win启动/                 ← Windows 用这里
│  ├─ 启动中文.bat           汉化并打开客户端
│  ├─ 卸载汉化.bat           还原官方英文原版
│  └─ 配套程序/              内置运行环境
├─ mac启动/                 ← Mac 用这里
│  ├─ 启动中文.command       首次汉化并生成中文版和快捷入口
│  ├─ 卸载汉化.command       还原官方英文原版
│  └─ 配套程序/              内置运行环境
└─ 语言包/                  翻译词库和共用程序
```

- **Windows**：平时直接从原来的桌面或开始菜单图标打开 Antigravity 即可。
- **Mac**：首次运行后，会在个人应用目录生成 `Antigravity 中文.app`（官方原版保持不变），并在桌面和 `mac启动` 里生成快捷入口 `Antigravity自动汉化.command`。日常用这个入口打开，它会先检查版本和汉化包更新，再打开中文版。移动了汉化包文件夹的话，在新位置再运行一次 `启动中文.command` 即可。

## 首次使用的设置

第一次运行“启动中文”时会逐项询问，直接回车就是推荐值。以后随时可以在 **汉化中心** 修改，改完立即保存；部分已打开的页面按 Ctrl+R（Mac 按 ⌘R）刷新或重新打开客户端即可生效。

| 设置 | 选项 | 推荐 |
|---|---|---|
| 客户端更新后怎么处理（Windows） | 自动汉化 / 询问 / 不处理 | 自动汉化 |
| 汉化包自动更新 | 自动更新 / 询问 / 关闭 | 自动更新 |
| 界面联网补充翻译（汉化包还没收录的新文字） | 开启 / 关闭 | 开启 |
| 标题自动翻译（Antigravity 生成标题默认为英文） | 开启 / 关闭 | 开启 |

已经装过汉化包的用户，下次运行“启动中文”时会单独问一次“界面联网补充翻译”；回答之前保持关闭。

### 客户端更新后会发生什么

在客户端里点“重启以更新”后，按你的设置处理：

- **自动汉化**：等新版本装好，自动关掉重启出来的英文窗口，重新汉化并打开中文版，过程中有进度窗口，大约 40 秒。
- **询问**：弹窗问你“是否现在一键汉化”。选“是”打开汉化窗口；选“否”则这个版本不再提醒。
- **不处理**：保持英文，需要时双击“启动中文”。

Mac 日常用 `Antigravity自动汉化.command` 打开，它会先检查客户端版本和汉化包更新。

### 汉化包自动更新、界面联网补充翻译与标题自动翻译

**汉化包自动更新**：无论从桌面图标、任务栏 / 程序坞还是“启动中文”打开 Antigravity，打开或退出时都会检查一次最新版本，并校验 SHA-256。检查更新只读取 GitHub 发布页。

- **自动更新（推荐）**：后台下载并替换。Windows 上界面译文当场更新，在客户端按 Ctrl+R 刷新即可看到，其余部分在下次关闭客户端时补齐；Mac 上退出中文版，再用 `Antigravity自动汉化.command` 打开一次即可生效。
- **询问**：弹窗确认是否更新，点“稍后再说”则 24 小时内不再提醒。
- **关闭**：保持当前版本。汉化中心里可以查看当前版本和已适配的最高客户端版本，并随时手动检查更新。

**界面联网补充翻译**：界面优先使用 2 万多条人工校对译文。Antigravity 更新后出现还没收录的按钮、菜单、提示文字时，开启这项会通过谷歌翻译临时显示中文。

- 结果只存在你的电脑上，汉化包收录人工译文后自动换成人工译文。
- 只发送这些界面文字。对话内容、代码、终端输出、文件名、链接、路径、账号信息、你自己的技能和规则说明，以及你输入的内容都留在本机。
- 关闭后，未收录的文字显示英文原文。

**标题自动翻译**：仅在 Antigravity 自动生成纯英文对话标题时译为中文，只在界面上显示，对话记录保持原样；亲手重命名的对话会一直保留你起的标题。

## 支持范围

| 项目 | 说明 |
|---|---|
| Windows x64 | 已在 Antigravity Desktop 2.32.2、2.33.0、2.34.0、2.35.1、2.35.2、2.36.0、2.37.0、2.38.0、2.39.0、2.41.1、2.42.0、2.43.0 实测，支持更新后自动汉化 |
| Apple 芯片 Mac | 保留官方原版，另建整包本地签名的独立中文副本（避免修改原版引发闪退或损坏提示）；Intel Mac 未验证 |
| 适用对象 | Antigravity Desktop 独立桌面客户端 |
| Remote SSH | 内置 SSH 打开的工作窗口使用本地词库翻译界面。已在 Windows x64 的 Antigravity Desktop 2.39.0 实测 |
| 兼容方式 | 每次汉化前都会检查客户端文件结构；新版本会先尝试自动适配，结构对不上时停下并提示你 |

## 常见问题

### 用汉化包会封号吗？

**汉化包本身不会导致封号：** 汉化只在本机替换你屏幕上看到的英文按钮、菜单和提示文字，既不读取或修改你的账号登录凭据，也不改动客户端与 Google 服务端的任何请求数据；全部源码公开可查，随时可双击“卸载汉化”还原成官方原版。

**怎样才会封号（常见踩坑）：** 封号通常与账号环境或违规操作触发 Google 官方风控、违反服务条款有关，例如：使用成百上千人共用的公共共享节点 / 被大量重复使用的低信誉出口 IP、频繁跨区切换 IP、使用反代工具把模型接入第三方 AI 工具调用、账号资料与当前登录地区对不上，以及拼车合租、购买共享成品号或多人异地混用同一账号等。

### Antigravity 更新后掉汉化、变回英文怎么办？会自动重汉化吗？

会。默认设置下，在客户端里点“重启以更新”后约 40 秒自动变回中文；如果还是英文，再双击一次“启动中文”即可。Mac 中文版用桌面上的“Antigravity自动汉化”打开。

### 联网翻译会上传我的对话吗？

对话留在本机。联网只用来补两类文字：汉化包还没收录的界面文字（按钮、菜单、提示），以及 Antigravity 自动生成的纯英文对话标题。两项都可以在汉化中心单独关闭，关闭后停止联网。“汉化包自动更新”只读取 GitHub 发布页上的版本信息并下载安装包，同样可以关闭。

### 能恢复官方原版吗？

能，按需要分两种方式（对话记录都会完整保留）：

- **临时快速切换**：在客户端 **汉化中心 → 界面语言** 点 **英文原版** 并点击“立即刷新”，无需卸载即可切到官方英文界面；原版状态下仍保留“汉化中心”入口，随时能一键切回中文。
- **完全卸载汉化**：保存工作后双击 **卸载汉化**，客户端会彻底还原成官方英文原版；以后想再用中文时再双击 **启动中文** 即可。

### 下载完整包、语言更新包还是 Source code？

第一次使用只下载完整包。语言更新包只给已经装过完整包的用户更新词条用；Source code 是给开发者用的源码。

### 支持哪些系统版本？

支持 Windows x64（已在 Google Antigravity Desktop 2.32.2、2.33.0、2.34.0、2.35.1、2.35.2、2.36.0、2.37.0、2.38.0、2.39.0、2.41.1、2.42.0、2.43.0 实测）和 Apple 芯片 Mac，Intel Mac 未验证。只适用于反重力（Antigravity Desktop）独立桌面客户端。

### 怎么更新语言包？

默认自动更新，设为“询问”时会先弹窗，点“立即更新”后同样自动完成，也可以在汉化中心手动检查。关闭了自动更新时，在[最新发布页](https://github.com/Ace2025001/antigravity-desktop-zhcn/releases/latest)下载完整包，解压后覆盖原来的汉化包文件夹（位置不要变），再双击“启动中文”。

### 汉化时客户端正在运行怎么办？

窗口会提示你保存并退出：按 1 立即关闭，按 2 等你手动退出，60 秒不操作会自动关闭。

### 能让 AI 助手帮我安装吗？

可以。把下面这句话发给豆包、DeepSeek、WorkBuddy、Antigravity、Codex、Claude Code 等 AI 助手：

> 帮我把 https://github.com/Ace2025001/antigravity-desktop-zhcn 安装到电脑上，按仓库里的 docs/ai-install.md 操作

更多问题见[常见问题页](https://ace2025001.github.io/antigravity-desktop-zhcn/faq/)。觉得好用的话，欢迎点右上角 ⭐ Star，让更多人搜到这个汉化包。

## 开发

需要 Node.js >= 22.12.0，执行 `npm ci --ignore-scripts`、`npm test`、`npm run validate`。参见 [系统架构](docs/architecture.md)、[构建与发布](docs/releasing.md)、[Mac 高级说明](macOS/README.md)、[AGENTS.md](AGENTS.md)、[贡献指南](CONTRIBUTING.md)。漏翻词条欢迎到 [Issue](https://github.com/Ace2025001/antigravity-desktop-zhcn/issues) 反馈。

采用 [MIT License](LICENSE) 开源。

## 友情链接

- [LINUX DO](https://linux.do/)：真诚、友善、团结、专业的技术社区，本项目在这里交流与反馈。
