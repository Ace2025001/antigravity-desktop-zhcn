import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { createRequire } from "node:module";
import { setImmediate } from "node:timers/promises";
import vm from "node:vm";
import test from "node:test";
import { patchCustomSchemeSource } from "../src/lib/patcher.mjs";
import { createRuntimeOverlay } from "../src/lib/translator.mjs";

const require = createRequire(import.meta.url);
const origin = "https://127.0.0.1:45817";
const originalScheme = `
function registerCustomSchemes() {
    protocol.registerSchemesAsPrivileged([
        {
            scheme: 'plugin',
        },
    ]);
}
function registerCustomSchemeHandlers() {}
`;

function startApp({ mode = "zhcn", beforeRead } = {}) {
  const app = new EventEmitter();
  app.getPath = () => "fixture";
  app.whenReady = () => new Promise(() => {});
  const injected = [];
  const requestListeners = [];
  function requireFixture(name) {
    if (name === "./remote/windowBackends") return { remoteBackendOf: (contents) => contents.backend };
    if (name === "./remote/remoteWindowSecurity") return { isRemoteSession: (session) => session.ssh === true };
    if (name === "fs") return { readFileSync: () => JSON.stringify({ uiMode: mode }) };
    if (name === "fs/promises") return {
      stat: async () => {
        await beforeRead?.();
        return { mtimeMs: 1, size: 100 };
      },
      readFile: async () => "/* __AGY_ZHCN_SIDECAR_OVERLAY_BEGIN__ */\nconst overlay = true;\n/* __AGY_ZHCN_SIDECAR_OVERLAY_END__ */",
    };
    return require(name);
  }
  const electron = {
    app,
    protocol: { handle() {} },
    session: {
      defaultSession: {
        async clearCache() {},
        webRequest: { onBeforeRequest: (...args) => requestListeners.push(args) },
      },
    },
  };
  vm.runInNewContext(patchCustomSchemeSource(originalScheme) + "\nregisterCustomSchemeHandlers();", {
    electron_1: electron, process: { platform: "win32", env: { LOCALAPPDATA: "fixture" } },
    require: requireFixture, URL, console,
  });

  function openWindow({ backend = { kind: "ssh" }, session = { ssh: true }, url = origin + "/", ...options } = {}) {
    const contents = new EventEmitter();
    const frame = { url, processId: 7, routingId: 17, isDestroyed: () => false, executeJavaScript: async () => {} };
    Object.assign(contents, {
      backend,
      session,
      getType: () => "window",
      mainFrame: frame,
      getURL: () => frame.url,
      isDestroyed: () => false,
      isLoadingMainFrame: () => false,
      executeJavaScriptInIsolatedWorld: async (...args) => injected.push(args),
      ...options,
    });
    app.emit("web-contents-created", {}, contents);
    return { frame, contents, finish: (isMain = true) => contents.emit("did-frame-finish-load", { senderFrame: frame }, isMain, 7, 17) };
  }
  return { openWindow, injected, requestListeners };
}

test("the registered SSH app window receives the existing translation only in an isolated world", async () => {
  const { openWindow, injected, requestListeners } = startApp();
  const remote = openWindow();
  remote.finish();
  await setImmediate();
  assert.equal(injected.length, 1);
  const [world, scripts, userGesture] = injected[0];
  assert.ok(world >= 1000);
  assert.equal(userGesture, false);
  const code = scripts[0].code;
  assert.match(code, /const overlay = true;/);
  assert.match(code, /__AGY_ZHCN_SSH_OVERLAY__/);
  assert.equal(requestListeners.length, 1, "the existing default-session interceptor is the only one registered");

  const renderer = vm.createContext({ location: { origin, pathname: "/" } });
  vm.runInContext(code, renderer);
  assert.equal(renderer.__AGY_ZHCN_SSH_OVERLAY__, true);
  const unrelated = vm.createContext({ location: { origin: "https://example.com", pathname: "/" } });
  vm.runInContext(code, unrelated);
  assert.equal(unrelated.__AGY_ZHCN_SSH_OVERLAY__, undefined);
});

test("ordinary windows, untrusted pages, child frames and English mode skip the SSH overlay", async () => {
  const { openWindow, injected } = startApp();
  const candidates = [
    { backend: null },
    { session: { ssh: false } },
    { url: "https://example.com/" },
    { url: origin + "/unrelated" },
    { url: "data:text/html,Disconnected" },
  ];
  for (const opts of candidates) openWindow(opts).finish();
  openWindow().finish(false);
  const english = startApp({ mode: "original" });
  english.openWindow().finish();
  await setImmediate();
  assert.deepEqual(injected, []);
  assert.deepEqual(english.injected, []);
});

test("a navigation while the local dictionary is being loaded cancels injection", async () => {
  let allowRead;
  const beforeRead = () => new Promise((resolve) => { allowRead = resolve; });
  const { openWindow, injected } = startApp({ beforeRead });
  const remote = openWindow();
  remote.finish();
  await setImmediate();
  assert.equal(typeof allowRead, "function");
  remote.frame.url = "data:text/html,Disconnected";
  allowRead();
  await setImmediate();
  assert.deepEqual(injected, []);
});

test("SSH 窗口通过 http://127.0.0.1 回环端口访问时也能注入隔离世界汉化", async () => {
  const { openWindow, injected, requestListeners } = startApp();
  const remote = openWindow({ url: "http://127.0.0.1:45818/" });
  remote.finish();
  await setImmediate();
  assert.equal(injected.length, 1);
  assert.equal(requestListeners.length, 1);
  assert.deepEqual(Array.from(requestListeners[0][0].urls), [
    "https://127.0.0.1:*/main.js",
    "https://127.0.0.1:*/main.js?*",
    "http://127.0.0.1:*/main.js",
    "http://127.0.0.1:*/main.js?*",
  ]);
});

test("the SSH overlay translates controls, preserves user content and makes no pack requests", async () => {
  const fetches = [];
  const element = (tagName, testId) => ({
    nodeType: 1, tagName, closest: () => null, hasAttribute: () => false,
    getAttribute: (name) => name === "data-testid" ? testId : null,
  });
  const text = (parentElement) => ({ nodeType: 3, parentElement, nodeValue: "New Conversation" });
  const control = text(element("BUTTON", "new-conversation"));
  const userContent = text(element("DIV", "user-message-content"));
  const document = {
    readyState: "complete",
    documentElement: element("HTML"),
    createTreeWalker() {
      const nodes = [control, userContent];
      return { nextNode: () => nodes.shift() };
    },
    querySelectorAll: () => [],
  };
  const renderer = vm.createContext({
    document,
    window: { location: { protocol: "https:" } },
    Node: { ELEMENT_NODE: 1, TEXT_NODE: 3, DOCUMENT_NODE: 9 },
    NodeFilter: { SHOW_ELEMENT: 1, SHOW_TEXT: 4 },
    MutationObserver: class { observe() {} },
    fetch: async (url) => { fetches.push(url); return { ok: false }; },
    __AGY_ZHCN_SSH_OVERLAY__: true,
  });
  vm.runInContext(createRuntimeOverlay({ exact: { "New Conversation": "新建对话" }, patterns: [] }), renderer);
  const settings = await renderer.__AGY_ZHCN_LOAD_SETTINGS__();
  assert.equal(settings.onlineTranslate, false);
  assert.equal(settings.titleAutoTranslate, false);
  assert.equal(control.nodeValue, "新建对话");
  assert.equal(userContent.nodeValue, "New Conversation");
  assert.equal(renderer.__AGY_ZHCN_OPEN_PACK_PANEL__, undefined);
  assert.deepEqual(fetches, []);
});
