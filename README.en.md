# Antigravity Desktop Chinese Localization (zh-CN Language Pack)

[![Latest release](https://img.shields.io/github/v/release/Ace2025001/antigravity-desktop-zhcn)](https://github.com/Ace2025001/antigravity-desktop-zhcn/releases/latest)
[![Stars](https://img.shields.io/github/stars/Ace2025001/antigravity-desktop-zhcn?style=flat&color=gold)](https://github.com/Ace2025001/antigravity-desktop-zhcn/stargazers)
[![Downloads](https://img.shields.io/github/downloads/Ace2025001/antigravity-desktop-zhcn/total)](https://github.com/Ace2025001/antigravity-desktop-zhcn/releases)
[![Platform](https://img.shields.io/badge/platform-Windows%20x64%20%7C%20macOS%20Apple%20Silicon-blue)](#supported-platforms)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Tested client](https://img.shields.io/badge/tested%20client-2.41.1-brightgreen)](#supported-platforms)

**Fully compatible with Google Antigravity v2.41.1** — an open-source **Simplified Chinese (zh-CN) language pack** featuring **`17,800+` exact rules and `4,400+` dynamic patterns** (covering menus, settings, agent runs, workflows, and 100+ official marketplace plugins). Works on Windows x64 and Apple Silicon Macs with a bundled Node.js runtime (zero dependencies), light-weight `CustomScheme` interception (never swaps out core `app.asar`), an in-app **汉化中心** (switch English/Chinese in 1 click), Chinese search in Settings, automatic re-localization after updates, and full uninstall.

[中文说明](README.md) · [Setup guides (Chinese)](https://ace2025001.github.io/antigravity-desktop-zhcn/) · [Guide for AI agents](docs/ai-install.md)

| Sign-in | Agent run | Settings |
|---|---|---|
| ![Antigravity sign-in page in Simplified Chinese](docs/images/zhcn-login.jpg) | ![Antigravity agent run steps in Simplified Chinese](docs/images/zhcn-agent-run.jpg) | ![Antigravity general settings in Simplified Chinese](docs/images/zhcn-settings-general.jpg) |

## Download and use

1. Download [**Antigravity-Windows+Mac.zip**](https://github.com/Ace2025001/antigravity-desktop-zhcn/releases/latest/download/Antigravity-Windows%2BMac.zip) and extract it, then run it from the extracted folder.
2. Open `win启动` (Windows) or `mac启动` (macOS).
3. Run **`启动中文`** (Start Chinese). Open **汉化中心** in the top-left `Antigravity` menu (the system menu bar on Mac) inside the client to manage settings, check updates, or switch instantly between Chinese and official English without uninstalling. When you want to **completely uninstall** the pack and restore original client files, run **`卸载汉化`**.

![Antigravity localization center inside the client: open from the top-left Antigravity menu to check version, inspect updates, and change settings](docs/images/zhcn-pack-center.png)

```text
antigravity汉化包/
├─ win启动/     Windows entry points: 启动中文.bat, 卸载汉化.bat
├─ mac启动/     macOS entry points: 启动中文.command (builds Antigravity 中文.app and Desktop shortcut Antigravity自动汉化.command), 卸载汉化.command
└─ 语言包/      translation data and shared code — keep it
```

## First-run settings

The first run asks setup questions; press Enter to accept the recommended values. Change them later anytime from **汉化中心** in the top-left `Antigravity` menu (or the macOS app menu).

| Setting | Options | Recommended |
|---|---|---|
| After the client updates (Windows) | Localize automatically / Ask me / Do nothing | Localize automatically |
| Language pack auto-update | Auto-update / Ask me / Off | Auto-update |
| Online fill-in for UI text not yet in the dictionary | On / Off | On |
| Title auto-translation (Antigravity generates English titles by default) | On / Off | On |

- **Localize automatically**: after “Restart to update”, the new version is localized and reopened in Chinese in about 40 seconds. **Ask me** prompts with an update card.
- **Language pack auto-update**: regardless of how Antigravity is launched, checks the latest GitHub release against SHA-256 `digest`. **Auto-update** updates the language pack cleanly in the background; **Ask me** prompts first; **Off** keeps the current version. Check version info, inspect updates, or switch any setting anytime from **汉化中心** in the top-left `Antigravity` menu.
- **Online fill-in**: the UI uses curated human translations first. When a client update adds buttons, menus or hints the dictionary does not cover yet, they are shown in Chinese via Google Translate until a curated translation ships, which then replaces it. Existing installs are asked once on the next `启动中文` run and stay off until they answer.
- **Title auto-translation**: when enabled, only AI-generated English conversation titles are translated for display, and stored chat records stay as they are; manually renamed titles keep the name you gave them.
- Only UI text and conversation titles are sent for translation; chat content, code, terminal output, file names, links, paths, account details, your own skills and rules, and anything you type stay on your computer. Language pack auto-update reads the GitHub release page and downloads the package.

## Features

- **汉化中心 (Pack Center)**: open it from the top-left `Antigravity` menu (the system menu bar on Mac) to see versions, check for updates, toggle instantly between Chinese and official English, and change every setting; hover for hints, one click saves.
- [**Video demo**](https://github.com/user-attachments/assets/37eace94-b436-4490-ba0a-ae24f26d7194): a tour of the 汉化中心 settings plus a real run of automatic re-localization after a client update (about 1 min 18 s, Chinese captions). [Watch the video](https://github.com/user-attachments/assets/37eace94-b436-4490-ba0a-ae24f26d7194).
- **Ready to run**: bundled runtime, no Node.js needed; finds the client automatically.
- **Thorough**: 20,000+ curated translations: menus, tray, settings, agent execution traces and tool calls (file edits, shell commands with exit codes, MCP tools, image generation), the Swarm side panel, the plugin marketplace (100+ plugins), quotas and input shortcuts. Names such as `agy` CLI, Catppuccin and Dracula are kept.
- **Reversible**: one click restores the official English client; on Mac the official app is kept and a Chinese copy is built alongside.

## Supported platforms

| Item | Notes |
|---|---|
| Windows x64 | Tested on Antigravity Desktop 2.32.2, 2.33.0, 2.34.0, 2.35.1, 2.35.2, 2.36.0, 2.37.0, 2.38.0, 2.39.0 and 2.41.1; follows client updates automatically |
| Apple Silicon macOS | Keeps the official app and builds a locally signed Chinese copy; Intel Macs not verified |
| Scope | Antigravity Desktop client only — **not** the Antigravity IDE extension |
| Compatibility | The client's file structure is checked before every run; new versions are adapted automatically when possible, otherwise it stops and tells you |

## FAQ

- **Will using this language pack get my account banned?** **No — the language pack itself will not cause a ban:** it only replaces on-screen English UI labels locally on your computer without touching your login credentials or any requests sent to Google, and all source code is open for inspection (restore English anytime via `卸载汉化`). Bans are typically triggered by account or policy issues under Google's Terms of Service — such as public shared network nodes used by thousands of people / low-reputation shared exit IPs, frequent region switching, feeding models into third-party AI tools via reverse proxies, mismatches between account profile and sign-in region, or account sharing, group-buy accounts, and multi-location concurrent logins.
- **Switch back to English or completely uninstall?** For a quick switch without uninstalling, open **汉化中心 → 界面语言** inside the client to toggle official English on or off anytime (the Pack Center menu remains available to switch back). To completely uninstall and restore original client files, save your work and run `卸载汉化`; your conversations are kept in both cases.
- **Full pack, language update or Source code?** First-time users need the full pack only. The language update is for existing users; Source code is for developers.
- **Updating the pack?** Keep **Language pack auto-update** enabled to update automatically on launch/quit, or download the latest release and overwrite the folder.
- **Install with an AI agent?** Ask Claude Code, Codex, Cursor or another agent to follow [docs/ai-install.md](docs/ai-install.md).

## Development

Requires Node.js >= 22.12.0. Run `npm ci --ignore-scripts`, `npm test` and `npm run validate`. See [architecture](docs/architecture.md), [releasing](docs/releasing.md), [contributing](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md).

MIT licensed.
