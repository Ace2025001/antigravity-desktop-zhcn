import assert from "node:assert/strict";
import test from "node:test";
import vm from "node:vm";
import { createFarewellNoticeScript, decideFarewellNotice } from "../src/lib/farewell-notice.mjs";
import { readFile } from "node:fs/promises";
import { createRuntimeOverlay } from "../src/lib/translator.mjs";

const okState = (extra = {}) => ({ ok: true, handled: true, noticeShownAt: "", grayNoticeShownAt: "", farewellShownAt: "", ...extra });

test("决定卡片：主进程未更新（接口或新字段不存在）时不显示灰测告别卡", () => {
  assert.equal(decideFarewellNotice({ uiLanguage: "en", state: null }), null);
  assert.equal(decideFarewellNotice({ uiLanguage: "zh-CN", state: null }), null);
  assert.equal(decideFarewellNotice({ uiLanguage: "en", state: { ok: true } }), null);
  assert.equal(decideFarewellNotice({ uiLanguage: "en", state: { ok: true, handled: true, noticeShownAt: "", farewellShownAt: "" } }), null);
});

test("决定卡片：官方中文未开启时对所有用户（含看过旧预告卡的老用户）只出现一次灰测告别卡", () => {
  assert.equal(decideFarewellNotice({ uiLanguage: "en", state: okState() }), "grayNotice");
  assert.equal(decideFarewellNotice({ uiLanguage: "", state: okState({ noticeShownAt: "2026-12-20" }) }), "grayNotice");
  assert.equal(decideFarewellNotice({ uiLanguage: "en", state: okState({ grayNoticeShownAt: "2026-12-24" }) }), null);
});

test("决定卡片：官方中文开启后出现一次告别卡，预告卡/灰测卡是否出现过不影响", () => {
  for (const lang of ["zh-CN", "zh", "zh_CN", "ZH-cn", "zh-TW"]) {
    assert.equal(decideFarewellNotice({ uiLanguage: lang, state: okState() }), "farewell", lang);
    assert.equal(decideFarewellNotice({ uiLanguage: lang, state: okState({ noticeShownAt: "x", grayNoticeShownAt: "y" }) }), "farewell", lang);
  }
  assert.equal(decideFarewellNotice({ uiLanguage: "zh-CN", state: okState({ farewellShownAt: "x" }) }), null);
  assert.equal(decideFarewellNotice({ uiLanguage: "zhx", state: okState() }), "grayNotice");
});

test("页面脚本可编译，并已拼进中文界面覆盖层末尾", () => {
  const script = createFarewellNoticeScript();
  assert.doesNotThrow(() => new vm.Script(script));
  const overlay = createRuntimeOverlay({ exact: { Hello: "你好" }, patterns: [] });
  assert.ok(overlay.includes("agy-zhcn://farewell"));
  assert.ok(overlay.trimEnd().endsWith(script.trim()));
});

test("页面脚本在没有浏览器环境时静默退出（漏翻扫描沙箱）", () => {
  assert.doesNotThrow(() => vm.runInNewContext(createFarewellNoticeScript(), {}));
});

function fakeElement(tag) {
  const el = {
    tagName: tag,
    children: [],
    attrs: {},
    style: {},
    hidden: false,
    isConnected: false,
    className: "",
    textContent: "",
    classList: {
      set: new Set(),
      add(c) { this.set.add(c); },
      remove(c) { this.set.delete(c); },
      contains(c) { return this.set.has(c); },
    },
    appendChild(child) { this.children.push(child); child.isConnected = true; return child; },
    setAttribute(k, v) { this.attrs[k] = String(v); },
    attachShadow() { this.shadowRoot = fakeElement("#shadow"); return this.shadowRoot; },
    remove() { this.isConnected = false; },
  };
  return el;
}

function collectText(node) {
  const kids = [...(node.children || []), ...(node.shadowRoot ? [node.shadowRoot] : [])];
  return [node.textContent || "", ...kids.map(collectText)].join("|");
}

async function runInFakePage({ uiLanguage, getResponse, markResponse, sshOverlay = false, panelOnly = false }) {
  const calls = [];
  const body = fakeElement("body");
  const documentElement = fakeElement("html");
  const jsonResponse = (data) => ({ ok: true, headers: { get: () => "application/json; charset=utf-8" }, json: async () => data });
  const htmlResponse = () => ({ ok: true, headers: { get: () => "text/html" }, json: async () => ({}) });
  const window = {};
  const sandbox = {
    window,
    document: {
      readyState: "complete",
      visibilityState: "visible",
      body,
      documentElement,
      createElement: (tag) => fakeElement(tag),
      addEventListener() {},
      removeEventListener() {},
    },
    chrome: { i18n: { getUILanguage: () => uiLanguage } },
    fetch: async (url, init = {}) => {
      const method = init.method || "GET";
      const payload = init.body ? JSON.parse(init.body) : null;
      calls.push({ url, method, payload });
      if (url !== "agy-zhcn://farewell") return htmlResponse();
      if (method === "GET") return getResponse === undefined ? htmlResponse() : jsonResponse(getResponse);
      return jsonResponse(markResponse);
    },
    setTimeout,
    requestAnimationFrame: (fn) => fn(),
    getComputedStyle: () => ({ backgroundColor: "rgb(255, 255, 255)" }),
    __AGY_ZHCN_SSH_OVERLAY__: sshOverlay,
    __AGY_ZHCN_PANEL_ONLY__: panelOnly,
  };
  window.top = window;
  sandbox.globalThis = sandbox;
  Object.assign(window, sandbox);
  vm.runInNewContext(createFarewellNoticeScript({ delayMs: 0 }), sandbox);
  await new Promise((r) => setTimeout(r, 30));
  const hosts = body.children.filter((c) => c.attrs["data-agy-zhcn-farewell"]);
  return { calls, hosts, text: hosts.map(collectText).join("\n") };
}

test("模拟页面：主进程已更新、官方中文未开启 → 老用户也登记并显示灰测告别卡", async () => {
  const r = await runInFakePage({ uiLanguage: "en", getResponse: okState({ noticeShownAt: "2026-12-20" }), markResponse: { ok: true } });
  assert.equal(r.hosts.length, 1);
  assert.equal(r.hosts[0].attrs["data-agy-zhcn-farewell"], "grayNotice");
  for (const word of ["官方中文版已开启灰度测试", "设置", "语言", "Language", "简体中文", "加入交流群", "知道了"]) {
    assert.ok(r.text.includes(word), word);
  }
  assert.deepEqual(r.calls.find((c) => c.method === "POST").payload, { action: "mark", key: "grayNotice" });
});

test("模拟页面：旧主进程缺少 grayNoticeShownAt 字段 → 不发 POST、不显示", async () => {
  const r = await runInFakePage({
    uiLanguage: "en",
    getResponse: { ok: true, handled: true, noticeShownAt: "", farewellShownAt: "" },
    markResponse: { ok: true },
  });
  assert.equal(r.hosts.length, 0);
  assert.equal(r.calls.filter((c) => c.method === "POST").length, 0);
});

test("模拟页面：官方中文已开启 → 显示告别卡，含切换、卸载与交流群", async () => {
  const r = await runInFakePage({ uiLanguage: "zh-CN", getResponse: okState({ noticeShownAt: "x" }), markResponse: { ok: true } });
  assert.equal(r.hosts.length, 1);
  assert.equal(r.hosts[0].attrs["data-agy-zhcn-farewell"], "farewell");
  for (const word of ["官方中文版已上线", "切换到官方中文", "彻底卸载汉化包", "加入交流群", "暂时保留汉化包"]) {
    assert.ok(r.text.includes(word), word);
  }
});

test("模拟页面：旧主进程没有接口、或已在别的窗口登记过 → 不显示", async () => {
  const legacy = await runInFakePage({ uiLanguage: "zh-CN", getResponse: undefined, markResponse: { ok: true } });
  assert.equal(legacy.hosts.length, 0);
  assert.equal(legacy.calls.filter((c) => c.method === "POST").length, 0);
  const taken = await runInFakePage({ uiLanguage: "en", getResponse: okState(), markResponse: { ok: false, reason: "already-shown" } });
  assert.equal(taken.hosts.length, 0);
});

test("模拟页面：Remote SSH 窗口和英文原版模式不运行", async () => {
  const ssh = await runInFakePage({ uiLanguage: "en", getResponse: okState(), markResponse: { ok: true }, sshOverlay: true });
  assert.equal(ssh.calls.length, 0);
  const panel = await runInFakePage({ uiLanguage: "en", getResponse: okState(), markResponse: { ok: true }, panelOnly: true });
  assert.equal(panel.calls.length, 0);
});

test("主进程补丁包含 farewell 接口：登记、防重复与打开卸载程序", async () => {
  const patched = await readFile(new URL("../src/lib/patcher.mjs", import.meta.url), "utf8");
  assert.ok(patched.includes("reqUrl.hostname === 'farewell'"));
  assert.ok(patched.includes("officialNoticeShownAt"));
  assert.ok(patched.includes("officialGrayNoticeShownAt"));
  assert.ok(patched.includes("officialFarewellShownAt"));
  assert.ok(patched.includes("grayNotice"));
  assert.ok(patched.includes("卸载汉化.bat"));
  assert.ok(patched.includes("卸载汉化.command"));
});
