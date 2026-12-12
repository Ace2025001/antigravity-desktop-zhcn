import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { buildModernWindowsDialogScript } from "./modern-dialog.mjs";

const execFileAsync = promisify(execFile);

export const REPO_URL = "https://github.com/Ace2025001/antigravity-desktop-zhcn";
export const COMMUNITY_URL = "https://github.com/Ace2025001";
export const COMPLETION_DIALOG_TITLE = "Antigravity 中文汉化包";
export const COMPLETION_DIALOG_TEXT = [
  "点击 Antigravity 左上角 Logo 图标里的「汉化中心」，",
  "可随时切换中英文、调整设置或检查更新。",
].join("\n");
export const COMPLETION_DIALOG_MESSAGE = [
  "汉化已完成！",
  "",
  "点击顶部菜单「汉化中心」，",
  "可随时切换中英文、调整设置或检查更新。",
].join("\n");
export const COMPLETION_DIALOG_BUTTONS = Object.freeze({
  star: "去 GitHub 点 Star 支持",
  community: "加入交流群",
  close: "关闭",
});

/**
 * Determine whether the post-localization Star dialog should appear.
 * Silent background auto-follow launches and automated test/CI runs never block on UI dialogs.
 */
export function shouldShowCompletionDialog({
  action,
  exitCode,
  dryVerify = false,
  env = process.env,
  platform = process.platform,
} = {}) {
  if (action !== "start" || exitCode !== 0 || dryVerify) return false;
  if (platform !== "win32" && platform !== "darwin") return false;
  if (env.AGY_SILENT_LAUNCH === "1" || env.AGY_NO_STAR_PROMPT === "1") return false;
  if (env.CI === "true" || Boolean(env.NODE_TEST_CONTEXT)) return false;
  return true;
}

/**
 * Shared modern card specification for both initial install completion and one-time upgrade prompts.
 */
export function getCompletionDialogSpec({
  repoUrl = REPO_URL,
  communityUrl = COMMUNITY_URL,
  previewOnly = false,
  headline = "汉化已完成！",
} = {}) {
  return {
    title: COMPLETION_DIALOG_TITLE,
    badge: COMPLETION_DIALOG_TITLE,
    icon: "star",
    headline,
    message: COMPLETION_DIALOG_TEXT,
    cancelId: "close",
    buttons: [
      { id: "close", text: COMPLETION_DIALOG_BUTTONS.close, style: "secondary" },
      previewOnly
        ? { id: "community", text: COMPLETION_DIALOG_BUTTONS.community, style: "primary" }
        : { id: "community", text: COMPLETION_DIALOG_BUTTONS.community, style: "primary", url: communityUrl, keepOpen: true },
      previewOnly
        ? { id: "star", text: COMPLETION_DIALOG_BUTTONS.star, style: "primary" }
        : { id: "star", text: COMPLETION_DIALOG_BUTTONS.star, style: "primary", url: repoUrl, keepOpen: true },
    ],
  };
}

/**
 * Build the PowerShell WinForms script for the Windows completion dialog.
 * Clicking the Star or Community CTA opens the corresponding URL in the default browser directly.
 */
export function buildWindowsCompletionDialogScript(
  repoUrl = REPO_URL,
  communityUrl = COMMUNITY_URL,
  options = {},
) {
  return buildModernWindowsDialogScript(
    getCompletionDialogSpec({ repoUrl, communityUrl, ...options }),
  );
}

/**
 * Show the completion dialog on Windows or macOS when running interactively.
 * Never throws: a failed UI prompt must not mark a completed localization as failed.
 */
export async function maybeShowCompletionDialog(options = {}) {
  if (!shouldShowCompletionDialog(options)) return null;
  const platform = options.platform ?? process.platform;
  const repoUrl = options.repoUrl ?? REPO_URL;
  const communityUrl = options.communityUrl ?? COMMUNITY_URL;
  const exec = options.exec ?? execFileAsync;

  try {
    if (platform === "win32") {
      const encoded = Buffer.from(buildWindowsCompletionDialogScript(repoUrl, communityUrl), "utf16le").toString("base64");
      const { stdout } = await exec(
        "powershell.exe",
        ["-NoProfile", "-STA", "-EncodedCommand", encoded],
        { windowsHide: true, timeout: 0, encoding: "utf8" },
      );
      const result = stdout.trim();
      if (result === "star") return "star";
      if (result === "community") return "community";
      return "close";
    }

    if (platform === "darwin") {
      const appleScript = [
        "on run argv",
        "set dialogMessage to item 1 of argv",
        "set dialogTitle to item 2 of argv",
        "set closeBtn to item 3 of argv",
        "set communityBtn to item 4 of argv",
        "set starBtn to item 5 of argv",
        "set res to display dialog dialogMessage with title dialogTitle buttons {closeBtn, communityBtn, starBtn} default button communityBtn",
        "return button returned of res",
        "end run",
      ].join("\n");
      let lastAction = "close";
      while (true) {
        const { stdout } = await exec(
          "/usr/bin/osascript",
          [
            "-e",
            appleScript,
            COMPLETION_DIALOG_MESSAGE,
            COMPLETION_DIALOG_TITLE,
            COMPLETION_DIALOG_BUTTONS.close,
            COMPLETION_DIALOG_BUTTONS.community,
            COMPLETION_DIALOG_BUTTONS.star,
          ],
          { timeout: 0, encoding: "utf8" },
        );
        const clicked = stdout.trim();
        if (clicked === COMPLETION_DIALOG_BUTTONS.star) {
          await exec("/usr/bin/open", [repoUrl], { timeout: 10000 }).catch(() => {});
          lastAction = "star";
          continue;
        }
        if (clicked === COMPLETION_DIALOG_BUTTONS.community) {
          await exec("/usr/bin/open", [communityUrl], { timeout: 10000 }).catch(() => {});
          lastAction = "community";
          continue;
        }
        return lastAction === "close" ? "close" : lastAction;
      }
    }
  } catch {
    return null;
  }
  return null;
}
