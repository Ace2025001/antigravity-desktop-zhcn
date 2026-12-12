import test from "node:test";
import assert from "node:assert/strict";
import {
  COMMUNITY_URL,
  COMPLETION_DIALOG_BUTTONS,
  COMPLETION_DIALOG_TEXT,
  COMPLETION_DIALOG_TITLE,
  REPO_URL,
  buildWindowsCompletionDialogScript,
  getCompletionDialogSpec,
  maybeShowCompletionDialog,
  shouldShowCompletionDialog,
} from "../src/lib/completion-dialog.mjs";

test("完成点赞弹窗仅在交互式启动中文成功时显示，静默跟进与测试环境跳过", () => {
  const cleanEnv = {};
  assert.equal(shouldShowCompletionDialog({ action: "start", exitCode: 0, dryVerify: false, env: cleanEnv, platform: "win32" }), true);
  assert.equal(shouldShowCompletionDialog({ action: "start", exitCode: 0, dryVerify: false, env: cleanEnv, platform: "darwin" }), true);
  assert.equal(shouldShowCompletionDialog({ action: "restore", exitCode: 0, dryVerify: false, env: cleanEnv, platform: "win32" }), false);
  assert.equal(shouldShowCompletionDialog({ action: "start", exitCode: 1, dryVerify: false, env: cleanEnv, platform: "win32" }), false);
  assert.equal(shouldShowCompletionDialog({ action: "start", exitCode: 0, dryVerify: true, env: cleanEnv, platform: "win32" }), false);
  assert.equal(shouldShowCompletionDialog({ action: "start", exitCode: 0, dryVerify: false, env: { AGY_SILENT_LAUNCH: "1" }, platform: "win32" }), false);
  assert.equal(shouldShowCompletionDialog({ action: "start", exitCode: 0, dryVerify: false, env: { AGY_NO_STAR_PROMPT: "1" }, platform: "win32" }), false);
  assert.equal(shouldShowCompletionDialog({ action: "start", exitCode: 0, dryVerify: false, env: { CI: "true" }, platform: "win32" }), false);
});

test("Windows 完成弹窗脚本包含标题、拉赞与入群路径文案、双高亮主按钮及不点击关闭不退出的逻辑", async () => {
  const script = buildWindowsCompletionDialogScript();
  assert.ok(script.includes(COMPLETION_DIALOG_TITLE));
  assert.ok(script.includes("汉化已完成！"));
  assert.ok(script.includes("点击 Antigravity 左上角 Logo 图标里的「汉化中心」，"));
  assert.ok(script.includes("可随时切换中英文、调整设置或检查更新。"));
  assert.ok(script.includes(COMPLETION_DIALOG_BUTTONS.star));
  assert.ok(script.includes(COMPLETION_DIALOG_BUTTONS.community));
  assert.ok(script.includes(COMPLETION_DIALOG_BUTTONS.close));
  assert.ok(!script.includes("System.Windows.Forms.LinkLabel"), "交流群升级为底部高亮按钮后不再使用 LinkLabel 小字");
  assert.ok(script.includes("ShowWindow($form.Handle, 5)"));
  assert.ok(script.includes(`Start-Process '${REPO_URL}'`));
  assert.ok(script.includes(`Start-Process '${COMMUNITY_URL}'`));
  assert.doesNotMatch(script, /Start-Process 'https:\/\/github\.com\/Ace2025001[^']*'.*\$form\.Close\(\)/, "点击交流群或 Star 跳转后不得自动关闭弹窗");

  const spec = getCompletionDialogSpec();
  assert.equal(spec.message, COMPLETION_DIALOG_TEXT);
  assert.equal(spec.buttons.length, 3);
  assert.equal(spec.buttons[1].style, "primary");
  assert.equal(spec.buttons[1].keepOpen, true);
  assert.equal(spec.buttons[2].style, "primary");
  assert.equal(spec.buttons[2].keepOpen, true);

  let recordedTimeout;
  let recordedScript = "";
  const res = await maybeShowCompletionDialog({
    action: "start",
    exitCode: 0,
    dryVerify: false,
    env: {},
    platform: "win32",
    exec: async (_cmd, args, opts) => {
      recordedTimeout = opts.timeout;
      recordedScript = Buffer.from(args[args.indexOf("-EncodedCommand") + 1], "base64").toString("utf16le");
      return { stdout: "community" };
    },
  });
  assert.equal(res, "community");
  assert.equal(recordedTimeout, 0, "Windows 弹窗不得定时自动关闭");
  assert.ok(recordedScript.includes(COMPLETION_DIALOG_BUTTONS.community));

  let macArgs = [];
  let macTimeout;
  await maybeShowCompletionDialog({
    action: "start",
    exitCode: 0,
    dryVerify: false,
    env: {},
    platform: "darwin",
    exec: async (_cmd, args, opts) => {
      macArgs = args;
      macTimeout = opts.timeout;
      return { stdout: `${COMPLETION_DIALOG_BUTTONS.close}\n` };
    },
  });
  assert.equal(macTimeout, 0, "macOS 弹窗不得定时自动关闭");
  assert.ok(!macArgs.join("\n").includes("giving up after"), "macOS display dialog 不得自动超时退出");
});

test("macOS 点击 Star 或交流群后保持重现引导，直到用户点击关闭才结束", async () => {
  const calls = [];
  let starPromptCalls = 0;
  const starResult = await maybeShowCompletionDialog({
    action: "start",
    exitCode: 0,
    dryVerify: false,
    env: {},
    platform: "darwin",
    exec: async (cmd, args) => {
      calls.push({ cmd, args });
      if (cmd === "/usr/bin/osascript") {
        starPromptCalls += 1;
        return { stdout: `${starPromptCalls === 1 ? COMPLETION_DIALOG_BUTTONS.star : COMPLETION_DIALOG_BUTTONS.close}\n` };
      }
      return { stdout: "" };
    },
  });
  assert.equal(starResult, "star");
  assert.equal(calls.length, 3);
  assert.equal(calls[1].cmd, "/usr/bin/open");
  assert.deepEqual(calls[1].args, [REPO_URL]);

  const closeCalls = [];
  const closeResult = await maybeShowCompletionDialog({
    action: "start",
    exitCode: 0,
    dryVerify: false,
    env: {},
    platform: "darwin",
    exec: async (cmd, args) => {
      closeCalls.push({ cmd, args });
      return { stdout: `${COMPLETION_DIALOG_BUTTONS.close}\n` };
    },
  });
  assert.equal(closeResult, "close");
  assert.equal(closeCalls.length, 1);

  const communityCalls = [];
  let commPromptCalls = 0;
  const communityResult = await maybeShowCompletionDialog({
    action: "start",
    exitCode: 0,
    dryVerify: false,
    env: {},
    platform: "darwin",
    exec: async (cmd, args) => {
      communityCalls.push({ cmd, args });
      if (cmd === "/usr/bin/osascript") {
        commPromptCalls += 1;
        return { stdout: `${commPromptCalls === 1 ? COMPLETION_DIALOG_BUTTONS.community : COMPLETION_DIALOG_BUTTONS.close}\n` };
      }
      return { stdout: "" };
    },
  });
  assert.equal(communityResult, "community");
  assert.equal(communityCalls.length, 3);
  assert.equal(communityCalls[1].cmd, "/usr/bin/open");
  assert.deepEqual(communityCalls[1].args, [COMMUNITY_URL]);
});

test("Windows 弹窗异常时安全降级为 null，不抛出中断主流程", async () => {
  const result = await maybeShowCompletionDialog({
    action: "start",
    exitCode: 0,
    dryVerify: false,
    env: {},
    platform: "win32",
    exec: async () => {
      throw new Error("模拟无图形界面失败");
    },
  });
  assert.equal(result, null);
});

test("全部 Windows 更新与跟进弹窗复用同一现代卡片组件且按钮明确", async () => {
  const {
    buildModernWindowsDialogScript,
    getClientFollowDialogSpec,
    getPackExitDialogSpec,
    getPackStartupDialogSpec,
    getRelaunchConfirmDialogSpec,
    getWarnNotifyDialogSpec,
  } = await import("../src/lib/modern-dialog.mjs");

  const startup = buildModernWindowsDialogScript(getPackStartupDialogSpec({ currentVersion: "3.1.3", latestVersion: "3.1.4" }));
  const exitPack = buildModernWindowsDialogScript(getPackExitDialogSpec({ currentVersion: "3.1.3", latestVersion: "3.1.4" }));
  const follow = buildModernWindowsDialogScript(getClientFollowDialogSpec({ version: "2.36.0" }));
  const relaunch = buildModernWindowsDialogScript(getRelaunchConfirmDialogSpec());
  const warn = buildModernWindowsDialogScript(getWarnNotifyDialogSpec({ message: "测试提示" }));

  for (const s of [startup, exitPack, follow, relaunch, warn]) {
    assert.ok(s.includes("DwmSetWindowAttribute"), "统一使用圆角现代卡片窗口");
    assert.ok(s.includes("ShowWindow($form.Handle, 5)"));
  }
  assert.ok(startup.includes("立即更新") && startup.includes("跳过此版本"));
  assert.ok(exitPack.includes("立即更新") && exitPack.includes("跳过此版本"));
  assert.ok(follow.includes("立即汉化") && follow.includes("此版本不提醒"));
  assert.ok(relaunch.includes("立即重启并汉化") && relaunch.includes("稍后再说"));
  assert.ok(warn.includes("知道了") && warn.includes("自动跟进未能完成"));
});
