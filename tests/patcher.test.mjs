import assert from "node:assert/strict";
import test from "node:test";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
  areAuxiliaryAsarPatchesCurrent,
  atomicReplaceFile,
  buildPatchedAsar,
  patchCustomSchemeSource,
  patchCustomWindowControlsSource,
  patchDisconnectedPageSource,
  patchLoadingOverlaySource,
  patchRemoteManagerSource,
  patchSshArgsSource,
} from "../src/lib/patcher.mjs";
import { sha256Buffer } from "../src/lib/hash.mjs";

const fixture = `"use strict";
function registerCustomSchemes() {
    protocol.registerSchemesAsPrivileged([
        {
            scheme: 'plugin',
            privileges: {
                standard: true,
            },
        },
    ]);
}
function registerCustomSchemeHandlers() {
    protocol.handle('plugin', async () => {
        return new Response(null, { status: 200 });
    });
}
`;

test("patchCustomSchemeSource adds a scoped scheme and redirect", () => {
  const patched = patchCustomSchemeSource(fixture);
  assert.match(patched, /scheme: 'agy-zhcn'/);
  assert.match(patched, /agy-zhcn:\/\/bundle\/main\.js/);
  assert.match(patched, /scheme: 'plugin'/);
});

test("patchCustomSchemeSource leaves the 2.30 favicon handler untouched", () => {
  const faviconHandler = `function handleFaviconProtocolRequest() {
    return new Response(null, {
        status: 404,
    });
}
`;
  const newerSource = fixture.replace("function registerCustomSchemeHandlers()", faviconHandler + "function registerCustomSchemeHandlers()")
    .replace(/    \}\);\n\}\n$/, "    });\n    protocol.handle('agy-favicon', handleFaviconProtocolRequest);\n}\n");
  const patched = patchCustomSchemeSource(newerSource);
  assert.ok(patched.includes(faviconHandler));
  assert.match(patched, /function registerCustomSchemeHandlers\(\) \{[\s\S]*agy-zhcn:\/\/bundle\/main\.js/);
});

test("patchCustomSchemeSource refuses a second patch", () => {
  const patched = patchCustomSchemeSource(fixture);
  assert.throws(
    () => patchCustomSchemeSource(patched),
    /已包含本项目补丁/,
  );
});

test("patchCustomSchemeSource refuses unknown source layout", () => {
  assert.throws(
    () => patchCustomSchemeSource("function changed() {}"),
    /补丁锚点不唯一/,
  );
});

test("atomicReplaceFile can roll back to the verified original", async () => {
  const tempRoot = await mkdtemp(path.join(os.tmpdir(), "agy-zhcn-test-"));
  const currentPath = path.join(tempRoot, "current.bin");
  const replacementPath = path.join(tempRoot, "replacement.bin");
  const original = Buffer.from("verified-original");
  const replacement = Buffer.from("verified-replacement");

  try {
    await writeFile(currentPath, original);
    await writeFile(replacementPath, replacement);
    const operation = await atomicReplaceFile({
      currentPath,
      replacementPath,
      currentExpectedHash: sha256Buffer(original),
      replacementExpectedHash: sha256Buffer(replacement),
    });
    assert.deepEqual(await readFile(currentPath), replacement);

    await operation.rollback();
    assert.deepEqual(await readFile(currentPath), original);
  } finally {
    await rm(tempRoot, { recursive: true, force: true });
  }
});

test("atomicReplaceFile refuses an unexpected current file", async () => {
  const tempRoot = await mkdtemp(path.join(os.tmpdir(), "agy-zhcn-test-"));
  const currentPath = path.join(tempRoot, "current.bin");
  const replacementPath = path.join(tempRoot, "replacement.bin");

  try {
    await writeFile(currentPath, "unexpected");
    await writeFile(replacementPath, "replacement");
    await assert.rejects(
      () =>
        atomicReplaceFile({
          currentPath,
          replacementPath,
          currentExpectedHash: sha256Buffer(Buffer.from("expected")),
          replacementExpectedHash: sha256Buffer(Buffer.from("replacement")),
        }),
      /当前哈希不一致/,
    );
    assert.equal(await readFile(currentPath, "utf8"), "unexpected");
  } finally {
    await rm(tempRoot, { recursive: true, force: true });
  }
});

test("patchLoadingOverlaySource localizes the initial loading screen text", () => {
  const fixture = `<div class="text">Loading Antigravity</div>`;
  const patched = patchLoadingOverlaySource(fixture);
  assert.match(patched, /正在加载 Antigravity/);
  assert.equal(patchLoadingOverlaySource(patched), patched);
});

test("patchCustomSchemeSource injects native dialog interception and localization", () => {
  const patched = patchCustomSchemeSource(fixture);
  assert.match(patched, /electron_1\.dialog/);
  assert.match(patched, /origShowMessageBox/);
  assert.match(patched, /origShowMessageBoxSync/);
  assert.match(patched, /origShowErrorBox/);
  assert.match(patched, /No updates available/);
  assert.match(patched, /Check for Updates/);
  assert.match(patched, /agy_zhcn_dialog\.json/);
});

test("patchCustomSchemeSource injects scoped sidecar iframe overlay hook with valid syntax", () => {
  const patched = patchCustomSchemeSource(fixture);
  assert.match(patched, /web-contents-created/);
  assert.match(patched, /did-frame-finish-load/);
  assert.match(patched, /contents\.getType\(\)\s*!==\s*'window'/);
  assert.match(patched, /webFrameMain\.fromId/);
  assert.match(patched, /__AGY_ZHCN_SIDECAR_OVERLAY_BEGIN__/);
  assert.match(patched, /__AGY_ZHCN_SIDECAR_APPLIED__/);
  assert.match(patched, /__AGY_ZHCN_DISABLE_AUTO_TRANSLATE__/);
  assert.doesNotThrow(() => new Function(patched));
});

test("patchCustomSchemeSource injects pack-update-check, settings write, apply/skip and macOS menu hooks", () => {
  const patched = patchCustomSchemeSource(fixture);
  assert.match(patched, /reqUrl\.hostname === 'pack-update-check'/);
  assert.match(patched, /reqUrl\.hostname === 'pack-update-apply'/);
  assert.match(patched, /reqUrl\.hostname === 'pack-update-skip'/);
  assert.match(patched, /mode === 'panel'/);
  assert.match(patched, /sync-autofollow/);
  assert.match(patched, /_zhAttachMacAppMenu/);
  assert.match(patched, /agy-zhcn-pack-center/);
  assert.match(patched, /汉化中心/);
  assert.match(patched, /__agyZhcnManualCheckRunning/);
  assert.match(patched, /pack-latest/);
  assert.match(patched, /pack-check-error/);
  assert.match(patched, /pack-updated/);
  assert.doesNotThrow(() => new Function(patched));
});

test("主进程支持 uiMode=original 原版放行、跳过原生菜单与子框架注入，并在主窗口保留汉化中心独立入口", () => {
  const sample = `
function registerCustomSchemes() {
    protocol.registerSchemesAsPrivileged([
        {
            scheme: 'vscode-webview',
        },
    ]);
}
function registerCustomSchemeHandlers() {
    electron_1.protocol.handle('vscode-file', () => {});
}
`;
  const patched = patchCustomSchemeSource(sample);
  assert.doesNotThrow(() => new Function(patched));
  assert.match(patched, /_zhGetInitialUiMode/);
  assert.match(patched, /let _zhUiModeCached = _zhGetInitialUiMode\(\);/);
  assert.match(patched, /if \(_zhUiModeCached === 'original'\) \{\s*callback\(\{\}\);\s*return;\s*\}/);
  assert.match(patched, /if \(isMainFrame\)/);
  assert.match(patched, /globalThis\.__AGY_ZHCN_PANEL_ONLY__=true;/);
  assert.match(patched, /if \(_zhUiModeCached === 'original' \|\| !frame\.parent\) return;/);
  assert.match(patched, /if \(_zhUiModeCached === 'original' \|\| typeof text !== 'string'\) return text;/);
  assert.match(patched, /_zhEnsureMacPackMenuOnAppMenu/);
  assert.match(patched, /_zhEnsureMacPackMenuOnAppMenu\(menu\)/);
  assert.match(patched, /plugin:\\\/\\\//, "Sidecar 子框架注入应放行 plugin:// 协议");
});

test("patchCustomSchemeSource 的 Sidecar 子框架放行列表同时兼容 plugin:// 与本机回环地址，拦截外部网站", () => {
  const patched = patchCustomSchemeSource(fixture);
  const m = patched.match(/if \(!(\/\^[^\n]+\/i)\.test\(frameUrl\)\) return;/);
  assert.ok(m, "应能定位到 frameUrl 协议门禁正则");
  const allowRe = new RegExp(m[1].slice(1, m[1].lastIndexOf("/")), "i");
  assert.equal(allowRe.test("plugin://swarm-auth/index.html"), true);
  assert.equal(allowRe.test("plugin://swarm_board/"), true);
  assert.equal(allowRe.test("http://127.0.0.1:42100/"), true);
  assert.equal(allowRe.test("https://localhost:8443/"), true);
  assert.equal(allowRe.test("https://example.com/"), false);
  assert.equal(allowRe.test("file:///C:/test.html"), false);
});

test("patchCustomSchemeSource 同时拦截 https:// 与 http://127.0.0.1:*/main.js 及带 ?* 参数请求（兼容 2.40.0+ 与 2.41.1+）", () => {
  const patched = patchCustomSchemeSource(fixture);
  assert.match(
    patched,
    /urls:\s*\[\s*'https:\/\/127\.0\.0\.1:\*\/main\.js',\s*'https:\/\/127\.0\.0\.1:\*\/main\.js\?\*',\s*'http:\/\/127\.0\.0\.1:\*\/main\.js',\s*'http:\/\/127\.0\.0\.1:\*\/main\.js\?\*'\s*\]/,
  );
});

test("patchCustomSchemeSource 包含全员一次性交流群/点赞引导弹窗标记且弹窗不设自动关闭超时", () => {
  const patched = patchCustomSchemeSource(fixture);
  assert.match(patched, /_zhMaybeShowOneTimeCommunityPrompt/);
  assert.match(patched, /communityPromptShownAt/);
  assert.match(patched, /kind:\s*'completion-star'/);
  assert.match(patched, /\{ windowsHide: true, encoding: 'utf8', timeout: 0 \}/);
});

test("2.40.0 主进程窗口控件、SSH 断连页及 SERVER_TOO_OLD 报错模块补丁生效且幂等", () => {
  const wcSrc = `const WINDOW_CONTROL_LABELS = {\n    minimize: 'Minimize',\n    maximize: 'Maximize',\n    close: 'Close',\n};`;
  const wcPatched = patchCustomWindowControlsSource(wcSrc);
  assert.match(wcPatched, /minimize: '最小化'/);
  assert.match(wcPatched, /maximize: '最大化'/);
  assert.match(wcPatched, /close: '关闭'/);
  assert.equal(patchCustomWindowControlsSource(wcPatched), wcPatched);

  const discSrc = `const BODY_BUTTON_LABELS = {\n    reconnect: 'Reconnect',\n    stop: 'Stop Server',\n    close: 'Close',\n};\nconst title = restarting ? 'Restarting…' : connecting ? 'Reconnecting…' : 'Disconnected';\nconst heading = restarting ? \`Restarting the Antigravity server on \${host}…\` : connecting ? \`Reconnecting to \${host}…\` : \`Disconnected from \${host}\`;\nconst body = restarting ? 'This window opens it again once it has started.' : connecting ? page.serverStopped ? \`Its server on \${host} stopped, and its agents with it.\` : \`Agents keep running on \${host}.\` : page.serverStopped ? \`Its agents on \${host} stopped with it.\` : \`Agents keep running on \${host} unless its server stopped.\`;\nconst html = \`<html lang="en">\`;`;
  const discPatched = patchDisconnectedPageSource(discSrc);
  assert.match(discPatched, /reconnect: '重新连接'/);
  assert.match(discPatched, /stop: '停止服务'/);
  assert.match(discPatched, /<html lang="zh-CN">/);
  assert.match(discPatched, /正在 \$\{host\} 上重启 Antigravity 服务…/);
  assert.equal(patchDisconnectedPageSource(discPatched), discPatched);

  const sshArgsSrc = `case 'SERVER_TOO_OLD': return 'The remote server is out of date. Reconnect to restart and update it.'; case 'CANCELLED': return 'The connection was cancelled.';`;
  const sshPatched = patchSshArgsSource(sshArgsSrc);
  assert.match(sshPatched, /远程服务端版本过旧/);
  assert.match(sshPatched, /连接已取消/);
  assert.equal(patchSshArgsSource(sshPatched), sshPatched);

  const rmSrc = `throw new types_1.RemoteError('SERVER_TOO_OLD', \`\${entry.label} is still running an older Antigravity server (\${(0, types_1.sanitizeRemoteText)(running.version, 64)}) instead of \${sshSession.expectedVersion}.\`);\ndetail: \`Could not load \${label} (\${errorDescription || errorCode}).\`;\ndetail: \`The window stopped unexpectedly (\${reason}).\`;`;
  const rmPatched = patchRemoteManagerSource(rmSrc);
  assert.match(rmPatched, /仍在运行旧版本 Antigravity 服务端/);
  assert.match(rmPatched, /无法加载 \$\{label\}/);
  assert.match(rmPatched, /窗口意外停止 \(\$\{reason\}\)/);
  assert.equal(patchRemoteManagerSource(rmPatched), rmPatched);
});

test("areAuxiliaryAsarPatchesCurrent 能识别未更新的新增主进程辅助模块，重打包后校验通过", async () => {
  const { createPackage } = await import("@electron/asar");
  const { mkdir } = await import("node:fs/promises");
  const dir = await mkdtemp(path.join(os.tmpdir(), "agy-aux-patch-test-"));
  try {
    const srcTree = path.join(dir, "src");
    await mkdir(path.join(srcTree, "dist", "remote"), { recursive: true });
    await writeFile(path.join(srcTree, "package.json"), JSON.stringify({ name: "Antigravity", version: "2.40.0" }), "utf8");
    await writeFile(path.join(srcTree, "dist", "customScheme.js"), fixture, "utf8");
    await writeFile(path.join(srcTree, "dist", "customWindowControls.js"), "const WINDOW_CONTROL_LABELS = {\n    minimize: 'Minimize',\n    maximize: 'Maximize',\n    close: 'Close',\n};", "utf8");
    await writeFile(path.join(srcTree, "dist", "remote", "disconnectedPage.js"), "const BODY_BUTTON_LABELS = {\n    reconnect: 'Reconnect',\n    stop: 'Stop Server',\n    close: 'Close',\n};", "utf8");

    const backupAsar = path.join(dir, "backup.asar");
    const patchedAsar = path.join(dir, "patched.asar");
    await createPackage(srcTree, backupAsar);

    assert.equal(await areAuxiliaryAsarPatchesCurrent({ backupAsarPath: backupAsar, currentAsarPath: backupAsar }), false);

    await buildPatchedAsar({
      sourceAsarPath: backupAsar,
      outputAsarPath: patchedAsar,
      customSchemePath: "dist/customScheme.js",
      expectedCustomSchemeSha256: sha256Buffer(Buffer.from(fixture, "utf8")),
    });

    assert.equal(await areAuxiliaryAsarPatchesCurrent({ backupAsarPath: backupAsar, currentAsarPath: patchedAsar }), true);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test("macOS 顶部系统菜单「汉化中心」优先查找 WebContentsView 子视图呼出面板，不退回旧检查弹窗", async () => {
  const vm = await import("node:vm");
  const { createRequire } = await import("node:module");
  const patched = patchCustomSchemeSource(fixture);
  let openedInHubView = null;
  let dialogCalled = false;

  const shellWc = {
    isDestroyed: () => false,
    getType: () => "window",
    getURL: () => "about:blank",
    executeJavaScript: async () => false,
  };
  const hubWc = {
    isDestroyed: () => false,
    getType: () => "window",
    getURL: () => "http://127.0.0.1:41234/",
    executeJavaScript: async (expr) => {
      const box = {
        globalThis: {
          __AGY_ZHCN_OPEN_PACK_PANEL__: (tab) => { openedInHubView = tab; },
        },
      };
      return vm.runInNewContext(expr, box);
    },
  };
  const mockWin = {
    isDestroyed: () => false,
    isMinimized: () => false,
    restore() {},
    focus() {},
    webContents: shellWc,
    contentView: { children: [{ webContents: hubWc }] },
  };
  class MockMenuItem {
    constructor(opts) { Object.assign(this, opts); }
  }
  const appSubmenu = {
    items: [
      { id: "about", label: "About Antigravity" },
      { id: "check-for-updates", label: "Check for Updates" },
    ],
    insert(pos, item) { this.items.splice(pos, 0, item); },
  };
  let appMenu = { items: [{ label: "Antigravity", submenu: appSubmenu }] };

  const sandbox = {
    require: createRequire(import.meta.url),
    process: { ...process, platform: "darwin" },
    console,
    Buffer,
    URL,
    Response,
    Promise,
    Set,
    Array,
    Map,
    JSON,
    setTimeout,
    clearTimeout,
    protocol: { registerSchemesAsPrivileged() {}, handle() {} },
    electron_1: {
      app: {
        getPath: () => os.tmpdir(),
        on() {},
        whenReady: () => new Promise(() => {}),
      },
      protocol: { handle() {} },
      session: { defaultSession: { clearCache: async () => {}, webRequest: { onBeforeRequest() {} } } },
      BrowserWindow: {
        getAllWindows: () => [mockWin],
        getFocusedWindow: () => mockWin,
      },
      webContents: { getAllWebContents: () => [shellWc, hubWc] },
      MenuItem: MockMenuItem,
      Menu: {
        getApplicationMenu: () => appMenu,
        setApplicationMenu: (m) => { appMenu = m; },
        buildFromTemplate: (t) => ({ items: t }),
        prototype: {},
      },
      dialog: {
        showMessageBox: async () => { dialogCalled = true; return { response: 0 }; },
      },
      shell: { openExternal: async () => {} },
    },
  };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(`${patched}\nregisterCustomSchemeHandlers();`, sandbox);

  sandbox.electron_1.Menu.setApplicationMenu(appMenu);
  const packCenterItem = appSubmenu.items.find((it) => it && it.id === "agy-zhcn-pack-center");
  assert.ok(packCenterItem, "Mac 应用菜单应插入汉化中心菜单项");
  packCenterItem.click();
  await new Promise((r) => setTimeout(r, 20));

  assert.equal(openedInHubView, "update", "应通过 WebContentsView 子视图呼出汉化中心面板");
  assert.equal(dialogCalled, false, "命中前端汉化中心面板后不得回退弹出旧检查框");
});

test("macOS 桌面快捷入口路由 agy-zhcn://mac-shortcut 支持创建、删除并阻止覆盖用户同名文件", async () => {
  const vm = await import("node:vm");
  const { createRequire } = await import("node:module");
  const { mkdir } = await import("node:fs/promises");
  const tmpDir = await mkdtemp(path.join(os.tmpdir(), "agy-mac-sc-"));
  try {
    const userDataDir = path.join(tmpDir, "userData");
    const stateDir = path.join(tmpDir, "state");
    const desktopDir = path.join(tmpDir, "Desktop");
    const packRoot = path.join(tmpDir, "pack");
    await mkdir(userDataDir, { recursive: true });
    await mkdir(stateDir, { recursive: true });
    await mkdir(desktopDir, { recursive: true });
    await mkdir(path.join(packRoot, "mac启动"), { recursive: true });
    await writeFile(path.join(packRoot, "mac启动", "启动中文.command"), "#!/bin/bash\n", "utf8");
    const selfUpdateScript = path.join(tmpDir, "self-update.mjs");
    await writeFile(selfUpdateScript, "// noop\n", "utf8");
    await writeFile(
      path.join(userDataDir, "agy_zhcn_pack_hook.json"),
      JSON.stringify({ packRoot, coreRoot: tmpDir, nodePath: process.execPath, selfUpdateScript, currentVersion: "3.2.2" }),
      "utf8",
    );

    const patched = patchCustomSchemeSource(fixture);
    const routeHandlers = new Map();
    const sandbox = {
      require: createRequire(import.meta.url),
      process: {
        ...process,
        platform: "darwin",
        env: { ...process.env, AGY_ZHCN_STATE_DIR: stateDir, AGY_ZHCN_MAC_DESKTOP_DIR: desktopDir },
      },
      console, Buffer, URL, Response, Promise, Set, Array, Map, JSON, setTimeout, clearTimeout,
      protocol: { registerSchemesAsPrivileged() {}, handle() {} },
      electron_1: {
        app: { getPath: (k) => (k === "userData" ? userDataDir : tmpDir), on() {}, whenReady: () => new Promise(() => {}) },
        protocol: { handle: (scheme, fn) => routeHandlers.set(scheme, fn) },
        session: { defaultSession: { clearCache: async () => {}, webRequest: { onBeforeRequest() {} } } },
        BrowserWindow: { getAllWindows: () => [], getFocusedWindow: () => null },
        dialog: { showMessageBox: async () => ({ response: 0 }) },
        shell: { openExternal: async () => {} },
      },
    };
    sandbox.globalThis = sandbox;
    vm.runInNewContext(`${patched}\nregisterCustomSchemeHandlers();`, sandbox);

    const handleAgy = routeHandlers.get("agy-zhcn");
    assert.ok(handleAgy, "应注册 agy-zhcn 协议处理器");

    const getRes = await (await handleAgy({ url: "agy-zhcn://mac-shortcut", method: "GET" })).json();
    assert.equal(getRes.supported, true);
    assert.equal(getRes.exists, false);
    assert.equal(getRes.hasLauncher, true);

    const createRes = await (
      await handleAgy({ url: "agy-zhcn://mac-shortcut", method: "POST", json: async () => ({ action: "create" }) })
    ).json();
    assert.equal(createRes.ok, true);
    assert.equal(createRes.exists, true);
    assert.equal(createRes.managed, true);
    const shortcutPath = path.join(desktopDir, "Antigravity自动汉化.command");
    const scBody = await readFile(shortcutPath, "utf8");
    assert.match(scBody, /# antigravity-zhcn managed shortcut v1/);

    const stateAfterCreate = JSON.parse(await readFile(path.join(stateDir, "pack-update-state.json"), "utf8"));
    assert.equal(stateAfterCreate.macDesktopShortcutCreated, true, "创建后应记录状态防止启动脚本强行重建");

    const removeRes = await (
      await handleAgy({ url: "agy-zhcn://mac-shortcut", method: "POST", json: async () => ({ action: "remove" }) })
    ).json();
    assert.equal(removeRes.ok, true);
    assert.equal(removeRes.exists, false);

    // 用户自建同名文件不得被覆盖或移除
    await writeFile(shortcutPath, "#!/bin/bash\necho user-custom\n", "utf8");
    const conflictRes = await (
      await handleAgy({ url: "agy-zhcn://mac-shortcut", method: "POST", json: async () => ({ action: "remove" }) })
    ).json();
    assert.equal(conflictRes.ok, false);
    assert.equal(conflictRes.reason, "conflict");
    assert.match(await readFile(shortcutPath, "utf8"), /user-custom/);
  } finally {
    await rm(tmpDir, { recursive: true, force: true });
  }
});

test("Windows 原生右键菜单项（Copy/Cut/Paste/Select All 等）应走通用映射而非仅限 darwin", () => {
  const patched = patchCustomSchemeSource(fixture);
  const commonIdx = patched.indexOf("const commonMenuLabels = {");
  const darwinIdx = patched.indexOf("if (process.platform === 'darwin') {", commonIdx);
  assert.ok(commonIdx > 0, "应定义通用右键菜单映射 commonMenuLabels");
  assert.ok(darwinIdx > commonIdx, "commonMenuLabels 应在 darwin 分支之前执行");
  const commonBlock = patched.slice(commonIdx, darwinIdx);
  for (const [en, zh] of [
    ["Copy", "复制"],
    ["Cut", "剪切"],
    ["Paste", "粘贴"],
    ["Select All", "全选"],
    ["Undo", "撤销"],
    ["Redo", "重做"],
    ["Delete", "删除"],
    ["Rename", "重命名"],
    ["Unpin", "取消置顶"],
    ["Mark Unread", "标记为未读"],
    ["Conversation Name", "对话名称"],
    ["Conversation ID", "对话 ID"],
    ["Project Name", "项目名称"],
    ["Fork", "分叉"],
    ["Split", "拆分"],
    ["Archive", "归档"],
    ["Restore", "恢复"],
    ["Snooze", "延后"],
    ["Split Right", "向右拆分"],
    ["Split Down", "向下拆分"],
    ["Fork in New Git Worktree", "在新建 Git 工作树中分叉"],
  ]) {
    assert.ok(commonBlock.includes(`'${en}': '${zh}'`), `通用菜单映射应包含 ${en} -> ${zh}`);
  }
});

