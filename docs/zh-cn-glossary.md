# Antigravity Simplified Chinese Glossary & i18n Notes

This glossary documents the Simplified Chinese (`zh-CN`) terminology conventions and practical i18n edge cases collected while maintaining [`Ace2025001/antigravity-desktop-zhcn`](https://github.com/Ace2025001/antigravity-desktop-zhcn) (currently covering **17,400+ exact UI strings** and **3,900+ dynamic patterns** through Antigravity **v2.38.0**).

It is shared openly for community alignment and as a lightweight reference if the Antigravity team finds it useful while building official Chinese support.

---

## 1. Core Terminology (20 Terms)

| English Term | Recommended `zh-CN` | Rationale / Notes |
| --- | --- | --- |
| **Agent** | 智能体 | Widely adopted standard in Chinese AI tooling; avoids the ambiguity of "代理" (which means network proxy). |
| **Subagent** | 子智能体 | Consistent with `Agent` -> 智能体. |
| **Workspace** | 工作区 | Standard VS Code / IDE convention; clearly distinct from `Project` (项目). |
| **Project** | 项目 | Paired with `Workspace` (工作区) across sidebar and settings. |
| **Artifact** | 工件 | Concise and established in Chinese software/AI workflows; avoids overly generic "产物/文件". |
| **Swarm** | 蜂群 | Vivid and widely understood for multi-agent collaboration (`/swarm`). |
| **Orchestrator** | 协调模型 / 编排器 | In model-picker rows, keeping `Orchestrator` or pairing `协调模型 (Orchestrator)` avoids confusion with `Executor` (执行模型). |
| **Executor** | 执行模型 | Paired with `Orchestrator` in model settings. |
| **Worktree** | 工作树 | Matches standard Git Chinese terminology; `Fork` is rendered as 分叉. |
| **Side Panel / Side Pane** | 侧面板 | Kept strictly distinct from `Sidebar` (侧边栏) so users never confuse left navigation with right/auxiliary panes. |
| **Sidebar** | 侧边栏 | Left primary navigation rail. |
| **Bundle** | 组合包 | Used in Marketplace for grouped plugins/skills; distinguishes from single `Plugin` (插件). |
| **Skill** | 技能 | Short, natural, and aligns with slash commands and agent capabilities. |
| **Hook** | 钩子 | Established developer term in Chinese. |
| **Prompt** | 提示词 | Standard Chinese AI term. |
| **Context Window** | 上下文窗口 | Standard Chinese LLM term. |
| **Banked Resets** | 储备重置 | Introduced in 2.38.0 for quota refills; conveys "saved/banked quota reset credits". |
| **Seasonal Touches** | 节日氛围装饰 | Conveys lightweight holiday UI details (e.g., snow effect through Jan 1) without sounding literal. |
| **Computer Use** | 电脑操作 | More natural in permission prompts (`Computer use: app permissions` -> `电脑操作：应用权限`) than literal "计算机使用". |
| **Restricted Mode** | 受限模式 | Matches VS Code Workspace Trust convention (`Trusted` -> 已信任, `Untrusted` -> 未信任). |

---

## 2. Open Questions Where Official Conventions Would Help

A few high-visibility product terms have multiple reasonable Chinese renderings; having an official preference would keep docs, plugins, and community guides aligned:

1. **`Swarm`** — 蜂群 vs. 智能体集群 vs. keeping `Swarm`.
2. **`Artifact`** — 工件 vs. 产物 vs. 成果物.
3. **`Worktree`** — 工作树 vs. keeping `Worktree`.
4. **`Computer Use`** — 电脑操作 vs. 桌面控制 vs. keeping `Computer Use`.
5. **`Banked Resets`** — 储备重置 vs. 预存重置次数 vs. 配额重置券.

---

## 3. Practical i18n Edge Cases Observed in Desktop UI

While localizing Antigravity Desktop (up through `2.38.0`), these recurring UI patterns caused the most friction for translation:

- **Split JSX text fragments**: Sentences split across text nodes and inline links/spans (e.g., `"Add " + <a>your Google AI Studio key</a> + " to use Gemini models..."`, or `Banked Resets` confirmation paragraphs) force awkward word order in Chinese when translated fragment-by-fragment. Passing interpolated variables into a single message template makes CJK word order clean and natural.
- **Hard 48-character truncations in plugin skill cards**: Skill descriptions truncated at 48 ASCII characters (`desc.slice(0, 48) + "..."`) break mid-word and differ from full strings. CSS `line-clamp` / `text-overflow: ellipsis` lets localized strings wrap cleanly without breaking dictionary keys.
- **Brand, model, and native identifier protection**: Model names (`Gemini`, `Claude`, `GPT-OSS`), slash commands (`/swarm`, `/feedback`), local folder/repo/branch names, and user account emails/names should always remain untranslated.
- **Consistent second-person pronoun**: Using `你` consistently (instead of mixing `您` and `你`) keeps tone modern and cohesive across settings, dialogs, and onboarding cards.
